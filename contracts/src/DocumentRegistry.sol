// SPDX-License-Identifier: MIT

// DocumentRegistry stores one record per document commitment: who registered
// it, when, which two witnesses attested, and whether it is still active.
// It has no owner or admin role and is not upgradeable, so nobody can alter
// or delete a record afterwards.
pragma solidity 0.8.28;

contract DocumentRegistry {
    /// @notice The state of a record. NotFound is first because an unwritten
    /// record is all zeros, so a commitment that was never registered reads
    /// as NotFound without any extra bookkeeping.
    enum Status {
        NotFound,
        Active,
        Superseded,
        Revoked
    }

    /// @notice Everything stored about one registered document.
    /// @dev supersedes and supersededBy are zero when there is no such record.
    struct Record {
        address owner;
        uint256 registeredAt;
        address[2] witnesses;
        Status status;
        bytes32 supersedes;
        bytes32 supersededBy;
    }

    /// @notice A document was registered.
    /// @param commitment The commitment of the registered document.
    /// @param owner The address that registered it.
    /// @param timestamp The block time of the registration.
    event DocumentRegistered(bytes32 indexed commitment, address indexed owner, uint256 timestamp);

    /// @notice A document was replaced by a newer registration.
    /// @param commitment The commitment of the old, replaced document.
    /// @param owner The owner of the record.
    /// @param timestamp The block time of the replacement.
    event DocumentSuperseded(bytes32 indexed commitment, address indexed owner, uint256 timestamp);

    /// @notice A document was revoked by its owner.
    /// @param commitment The commitment of the revoked document.
    /// @param owner The owner of the record.
    /// @param timestamp The block time of the revocation.
    event DocumentRevoked(bytes32 indexed commitment, address indexed owner, uint256 timestamp);

    /// @notice The commitment has already been registered.
    error CommitmentAlreadyRegistered();

    /// @notice The deadline for the witness attestations has passed.
    error DeadlineExpired();

    /// @notice Both witnesses are the same address.
    error WitnessesNotDistinct();

    /// @notice A witness is the same address as the sender.
    error WitnessIsTestator();

    /// @notice The record is not active: it was never registered, or it has
    /// already been superseded or revoked.
    error RecordNotActive();

    /// @notice The sender does not own the record.
    error NotRecordOwner();

    mapping(bytes32 commitment => Record) private records;

    /// @notice Registers a document commitment attested by two witnesses.
    /// @param commitment The salted hash of the document.
    /// @param supersedes The commitment this registration replaces, or zero.
    /// @param deadline The last block time at which the attestations are valid.
    /// @param witnesses The addresses of the two witnesses.
    /// @param signatures The witnesses' signatures, in the same order.
    function register(
        bytes32 commitment,
        bytes32 supersedes,
        uint256 deadline,
        address[2] calldata witnesses,
        bytes[2] calldata signatures
    ) external {
        if (records[commitment].status != Status.NotFound) {
            revert CommitmentAlreadyRegistered();
        }
        if (block.timestamp > deadline) {
            revert DeadlineExpired();
        }
        if (witnesses[0] == witnesses[1]) {
            revert WitnessesNotDistinct();
        }
        if (witnesses[0] == msg.sender || witnesses[1] == msg.sender) {
            revert WitnessIsTestator();
        }
        _verifyWitnessSignatures(commitment, deadline, witnesses, signatures);

        if (supersedes != bytes32(0)) {
            _markSuperseded(supersedes, commitment);
        }

        Record storage record = records[commitment];
        record.owner = msg.sender;
        record.registeredAt = block.timestamp;
        record.witnesses = witnesses;
        record.status = Status.Active;
        record.supersedes = supersedes;

        emit DocumentRegistered(commitment, msg.sender, block.timestamp);
    }

    /// @notice Revokes a document. Only its owner can do this, and only
    /// while the record is active.
    /// @param commitment The commitment of the document to revoke.
    function revoke(bytes32 commitment) external {
        Record storage record = records[commitment];
        _requireActiveAndOwnedBySender(record);

        record.status = Status.Revoked;

        emit DocumentRevoked(commitment, msg.sender, block.timestamp);
    }

    /// @notice Returns the record for a commitment.
    /// @param commitment The commitment to look up.
    /// @return The stored record, or an empty record with status NotFound.
    function getRecord(bytes32 commitment) external view returns (Record memory) {
        return records[commitment];
    }

    /// @notice Checks that both witnesses signed the attestation.
    /// @dev PLACEHOLDER: this function does not check anything yet, so the
    /// contract accepts any signatures. It must not be deployed until the
    /// EIP-712 verification has been added here.
    function _verifyWitnessSignatures(bytes32, uint256, address[2] calldata, bytes[2] calldata) internal pure {}

    /// @dev Marks an old record as replaced by a new commitment.
    function _markSuperseded(bytes32 oldCommitment, bytes32 newCommitment) internal {
        Record storage oldRecord = records[oldCommitment];
        _requireActiveAndOwnedBySender(oldRecord);

        oldRecord.status = Status.Superseded;
        oldRecord.supersededBy = newCommitment;

        emit DocumentSuperseded(oldCommitment, msg.sender, block.timestamp);
    }

    /// @dev Status is checked before owner so that an unknown commitment
    /// reports RecordNotActive rather than a misleading NotRecordOwner.
    function _requireActiveAndOwnedBySender(Record storage record) internal view {
        if (record.status != Status.Active) {
            revert RecordNotActive();
        }
        if (record.owner != msg.sender) {
            revert NotRecordOwner();
        }
    }
}

// The interface of the DocumentRegistry contract. wagmi and viem read the types from it.
import { parseAbi } from 'viem'

export const registryAbi = parseAbi([
  'struct Record { address owner; uint256 registeredAt; address[2] witnesses; uint8 status; bytes32 supersedes; bytes32 supersededBy; }',
  'function register(bytes32 commitment, bytes32 supersedes, uint256 deadline, address[2] witnesses, bytes[2] signatures)',
  'function revoke(bytes32 commitment)',
  'function getRecord(bytes32 commitment) view returns (Record)',
  'error CommitmentAlreadyRegistered()',
  'error DeadlineExpired()',
  'error WitnessesNotDistinct()',
  'error WitnessIsTestator()',
  'error RecordNotActive()',
  'error NotRecordOwner()',
  'error InvalidSignature()',
])

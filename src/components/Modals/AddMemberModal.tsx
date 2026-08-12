import { useState } from 'react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { membersApi } from '../../api/members.api';
import { MemberDto, ProjectRole } from '../../types';
import { User, Crown, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/auth.store';

interface MembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  members: MemberDto[];
  onMembersChange: (members: MemberDto[]) => void;
  isOwner: boolean;
}

export const MembersModal = ({
  isOpen,
  onClose,
  projectId,
  members,
  onMembersChange,
  isOwner,
}: MembersModalProps) => {
  const { user } = useAuthStore();
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddMember = async () => {
    if (!userId.trim()) {
      toast.error('Please enter a User ID');
      return;
    }

    setIsLoading(true);
    try {
      const member = await membersApi.add(projectId, {
        userId: userId.trim(),
        role: ProjectRole.Member,
      });
      onMembersChange([...members, member]);
      setUserId('');
      toast.success('Member added successfully');
    } catch {
      toast.error('Failed to add member. Check the User ID is correct.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Remove this member from the project?')) return;
    try {
      await membersApi.remove(projectId, memberId);
      onMembersChange(members.filter((m) => m.userId !== memberId));
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: ProjectRole) => {
    try {
      const updated = await membersApi.updateRole(projectId, memberId, {
        newRole,
      });
      onMembersChange(
        members.map((m) => (m.userId === memberId ? updated : m))
      );
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Project Members" size="md">
      <div className="flex flex-col gap-4">
        {/* Member list */}
        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
          {members.map((member) => (
            <div
              key={member.userId}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  {member.role === ProjectRole.Owner ? (
                    <Crown size={14} className="text-yellow-600" />
                  ) : (
                    <User size={14} className="text-primary-700" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {member.username}
                  </p>
                  <p className="text-xs text-gray-500">{member.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Role badge / selector */}
                {isOwner && member.userId !== user?.userId ? (
                  <select
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-400"
                    value={member.role}
                    onChange={(e) =>
                      handleUpdateRole(member.userId, Number(e.target.value))
                    }
                  >
                    <option value={ProjectRole.Member}>Member</option>
                    <option value={ProjectRole.Owner}>Owner</option>
                  </select>
                ) : (
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      member.role === ProjectRole.Owner
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {member.role === ProjectRole.Owner ? 'Owner' : 'Member'}
                  </span>
                )}

                {/* Remove button */}
                {isOwner &&
                  member.userId !== user?.userId &&
                  member.role !== ProjectRole.Owner && (
                    <button
                      onClick={() => handleRemoveMember(member.userId)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>

        {/* Add member — owners only */}
        {isOwner && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Add Member by User ID
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Paste user ID here..."
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleAddMember}
                isLoading={isLoading}
                size="md"
              >
                Add
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Ask the user to share their User ID from their profile.
            </p>
          </div>
        )}

        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

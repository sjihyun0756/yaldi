// hooks/useInviteMember.ts

import { useState } from 'react';
// import { apiController } from '../apis/apiController';
// import { toast } from '../utils/toast';
import { type TeamMember } from '../types/teams';
import type { ApiError } from '../types/api';

interface UseInviteMemberReturn {
  inviteMember: (teamKey: number, user: TeamMember) => Promise<TeamMember>;
  isInviting: boolean;
  inviteError?: string | null;
}

export const useInviteMember = (): UseInviteMemberReturn => {
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const inviteMember = async (
    teamKey: number,
    user: TeamMember
  ): Promise<TeamMember> => {
    setIsInviting(true);
    setInviteError(null);

    try {
      console.log('📨 [useInviteMember] Inviting user:', teamKey, "에", user.userKey);

      // 🎯 더미 데이터 (실제로는 API 호출)
      await new Promise(resolve => setTimeout(resolve, 800));

      const newMember: TeamMember = user;

      // 실제 API 호출 시:
      // const response = await apiController.post<TeamMember>(
      //   `/teams/${teamKey}/invitations`,
      //   { userKey }
      // );
      // const newMember = response.data;

      console.log('✅ [useInviteMember] Invitation sent successfully');
      // toast.success('초대를 보냈습니다.');

      return newMember;

    } catch (err) {

      const error = err as ApiError;

      console.error('❌ [useInviteMember] Failed to invite:', error);

      let errorMessage = '멤버 초대에 실패했습니다.';

      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;

        switch (status) {
          case 409:
            errorMessage = '이미 팀에 속한 멤버이거나 초대된 멤버입니다.';
            break;
          case 404:
            errorMessage = '사용자를 찾을 수 없습니다.';
            break;
          case 403:
            errorMessage = '멤버를 초대할 권한이 없습니다.';
            break;
          default:
            errorMessage = data.message || errorMessage;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      setInviteError(errorMessage);
      // toast.error(errorMessage);

      throw new Error(errorMessage);

    } finally {
      setIsInviting(false);
    }
  };

  return {
    inviteMember,
    isInviting,
    inviteError,
  };
};
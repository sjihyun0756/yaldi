import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import WorkSpacePage from './WorkSpacePage';
import { useAuthStore } from '../../stores/authStore';
import { apiController } from '../../apis/apiController';
import Spinner from '../../components/common/Spinner';

interface validateReponse {
  isMember: boolean;
  projectKey: number;
  redirectUrl: string;
}

const WorkspaceViewerPage: React.FC = () => {
  const { viewerLinkKey } = useParams<{ viewerLinkKey: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.currentUser);
  const setProjectKey = useAuthStore((state) => state.setProjectKey);
  const setViewerLinkKey = useAuthStore((state) => state.setViewerLinkKey);
  const [isChecking, setIsChecking] = useState(true);
  const [projectKeyFromViewCode, setProjectKeyFromViewCode] = useState<number | undefined>(undefined);


  useEffect(() => {
    const checkAccess = async () => {
      if (!viewerLinkKey) {
        // viewerLinkKey가 없으면 랜딩으로 이동
        navigate('/', { replace: true });
        return;
      }

      // TODO: API 호출로 뷰어 링크에 해당하는 프로젝트 정보 가져오기
      const response = await apiController({
        url: `/api/v1/viewer/${viewerLinkKey}/validate`,
        method: 'get',
      });
      const { isMember, projectKey, redirectUrl }: validateReponse = response.data.result;

      // projectKey를 store에 저장 (멤버가 아닌 경우에도 필요)
      setProjectKey(projectKey);
      setProjectKeyFromViewCode(projectKey);

      if (isMember) {
        // 로그인한 프로젝트 멤버면 편집 모드로 리다이렉트
        navigate(redirectUrl, { replace: true });
        return;
      }

      // 멤버가 아닌 경우 뷰어 모드로 진행
      setIsChecking(false);
      setViewerLinkKey(viewerLinkKey);
    };

    checkAccess();
  }, [viewerLinkKey, currentUser, navigate, setProjectKey, setViewerLinkKey]);

  // 권한 체크 중이면 로딩 표시
  if (isChecking) {
    return (
      <Spinner />
    );
  }

  // 뷰어 모드로 워크스페이스 표시
  return <WorkSpacePage mode="view" projectKeyFromViewCode={projectKeyFromViewCode} />;
  // return <WorkspaceLayout mode="view" />
};

export default WorkspaceViewerPage;

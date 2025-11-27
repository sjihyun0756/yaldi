import React from "react";
import { apiController } from "../../apis/apiController";
import { useAuthStore } from "../../stores/authStore";
import { useNavigate, useSearchParams } from "react-router-dom";
import Spinner from "../../components/common/Spinner";



export const LoginRedirect: React.FC = () => {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const getUser = async () => {
    const response = await apiController({
      url: '/api/v1/users/me',
      method: 'get',
    });
    return response.data.result;
  };

  React.useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // 사용자 정보 가져오기
        const userData = await getUser();

        // 로그인 성공 - 사용자 정보 저장
        login(userData);

        // URL 쿼리 파라미터에서 authType 추출
        const actionType = searchParams.get("authType");

        // authType에 따른 리디렉션 처리
        if (actionType === "LOGIN") {
          navigate("/mypage", { replace: true });
        } else if (actionType === "SIGNUP" || actionType === "REJOIN") {
          navigate("/signup", { replace: true });
        } else {
          console.warn("예상치 못한 actionType:", actionType);
          navigate("/", { replace: true });
        }
      } catch (err) {
        console.error("인증 처리 중 실패:", err);
        navigate("/login", { replace: true });
      }
    };

    handleAuthCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  return (
    <Spinner />
  );
};
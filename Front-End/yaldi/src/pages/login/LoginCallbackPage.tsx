import React from "react";
import { apiController } from "../../apis/apiController";
import { useAuthStore } from "../../stores/authStore";
import { useNavigate } from "react-router-dom";

// BASE_URL/oauth2/redirect?authType=LOGIN

export const LoginRedirect: React.FC = () => {
  const [loading, setLoading] = React.useState<boolean>(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  React.useEffect(() => {

    const getUesr = async () => {
      try {
        const response = await apiController({
          url: '/api/v1/users/me',
          method: 'get',
        })
        login(response.data.result);
      } catch (err) {
        console.log("유저 정보 조회 실패:", err);
        navigate("/login", { replace: true });
      }
    }

    const handleAuthCallback = async () => {
      setLoading(true);

      try {
        // URL에서 인증 코드 추출
        const urlParams = new URLSearchParams(window.location.search);
        const actionType = urlParams.get("authType");

        if (actionType === "LOGIN") {
          navigate("/mypage", { replace: true });
        } else {
          navigate("/signup", { replace: true });
        }
      } catch (err) {
        console.log("로그인 과정 실패:", err);
        navigate("/login", { replace: true });
      }
    }

    getUesr();
    handleAuthCallback();
  }, []);



  if (loading) {
    return <div>Loading...</div>;
  }


  return null;

}
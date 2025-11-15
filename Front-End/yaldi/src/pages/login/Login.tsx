import React from 'react';
import GoogleIcon from '../../assets/icons/google-icon.svg?react';
import GitHubIcon from '../../assets/icons/github-icon.svg?react';
import SSAFYIcon from '../../assets/icons/ssafy-icon.svg?react';
import LoginVideo from '../../assets/video/login-video.mp4';
import { theme } from '../../styles/theme';

const baseURL = import.meta.env.VITE_API_BASE_URL || "";

const Login: React.FC = () => {
  const handleGoogleLogin = async() => {
    console.log('Google 로그인');

    try {
      // window.location.replace(`${baseURL}/oauth2/authorization/google`);
      window.location.replace(`${baseURL}/api/v1/oauth2/authorization/google`)
    } catch (error) {
      console.log("로그인 요청 실패:", error);
    }


  };

  const handleGitHubLogin = () => {
    console.log('GitHub 로그인');

    try {
      window.location.replace(`${baseURL}/oauth2/authorization/github`);
    } catch (error) {
      console.log("로그인 요청 실패:", error);
    }


  };

  const handleSSAFYLogin = () => {
    console.log('SSAFY 로그인');
  };

  return (
    <div className="flex h-screen w-full bg-loginleft">
      {/* 왼쪽 영역 - 영상 */}
      <div
        className="flex-1 flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: theme.loginLeft }}
      >
        <video
          src={LoginVideo}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-contain"
        />
      </div>

      {/* 오른쪽 영역 - 로그인 버튼들 */}
      <div className="flex-1 flex items-center justify-center bg-my-white">
        <div className="w-full max-w-md px-8 space-y-6">
          <h1 className="text-3xl font-bold text-my-black mb-8 text-center">
            Yaldi에 오신 것을 환영합니다
          </h1>

          {/* Google 로그인 버튼 */}
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-4 px-6 py-4 bg-my-white border-2 border-my-border rounded-xl hover:border-blue hover:shadow-md transition-all duration-200 font-semibold text-my-black"
          >
            <GoogleIcon className="w-6 h-6" />
            <span>Login in with Google</span>
          </button>

          {/* GitHub 로그인 버튼 */}
          <button
            onClick={handleGitHubLogin}
            className="w-full flex items-center justify-center gap-4 px-6 py-4 bg-my-white border-2 border-my-border rounded-xl hover:border-blue hover:shadow-md transition-all duration-200 font-semibold text-my-black"
          >
            <GitHubIcon className="w-6 h-6" />
            <span>Login in with GitHub</span>
          </button>

          {/* SSAFY 로그인 버튼 */}
          <button
            onClick={handleSSAFYLogin}
            className="w-full flex items-center justify-center gap-4 px-6 py-4 bg-my-white border-2 border-my-border rounded-xl hover:border-blue hover:shadow-md transition-all duration-200 font-semibold text-my-black"
          >
            <SSAFYIcon className="w-6 h-6" />
            <span>Login in with SSAFY</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;

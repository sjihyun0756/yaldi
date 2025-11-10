import React, { Fragment, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";

import FilledButton from "../../components/common/FilledButton";
import LinedButton from "../../components/common/LinedButton";
import ToggleButton from "../../components/common/ToggleButton";
import EditVersionModal from "./EditVersionModal";
import DeleteVersionModal from "./DeleteVersionModal";
import DummyDataModal from "./DummyDataModal";
import RollbackModal from "./RollbackModal";

import EditIcon from "../../assets/icons/edit_icon.svg?react";
import CopyIcon from "../../assets/icons/copy_icon.svg?react";
import CheckIcon from "../../assets/icons/check_icon.svg?react";
import SuccessIcon from '../../assets/icons/build_success_icon.svg?react';
import FailIcon from "../../assets/icons/build_fail_icon.svg?react";
import WarningIcon from "../../assets/icons/build_warning_icon.svg?react";
import CanceledIcon from "../../assets/icons/build_cancel_icon.svg?react";
import WaitingIcon from "../../assets/icons/wait_icon.svg?react";
import DownIcon from "../../assets/icons/down_icon.svg?react";
import UpIcon from "../../assets/icons/up_icon.svg?react";
import DownloadIcon from "../../assets/icons/import_icon.svg?react";
import AddIcon from "../../assets/icons/plus_icon.svg?react";

interface DummyDataItem {
  "mockDataKey": number;
  "status": string;
  "versionKey": number;
  "rowCount": number;
  "fileName": string;
  "downloadUrl": string;
}

interface VersionItem {
  // 임의로 적은 것.
  status: string;
  aiAdvise: string;
  versionKey: number;
  versionName: string;
  description: string;
  isPublic: boolean;
  mySql: string;
  postgres: string;
  dummyDataList: DummyDataItem[];
  createAt: Date;
  updatedAt?: Date;
}


const VersionDetailPage: React.FC = () => {

  const navigate = useNavigate();
  const projectKey = useParams().projectKey || 0;
  const versionKey = useParams().versionKey || 0;

  // 더미 데이터
  const dymmyVersionItem: VersionItem = {
    status: 'WARNING',
    aiAdvise: "이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 이건 이렇게 저건 저렇게 ",
    versionKey: 101,
    versionName: 'UserAccount',
    description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
    isPublic: true,
    mySql: "...",
    postgres: "???",
    dummyDataList: [
      {
        "mockDataKey": 1,
        "status": "COMPLETED",
        "versionKey": 1,
        "rowCount": 100,
        "fileName": "mock_data_v1_0_0_1699012345678.sql",
        "downloadUrl": "https://yaldi-bucket.s3.ap-northeast-2.amazonaws.com/mock-data/mock_data_v1_0_0_1699012345678.sql?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20251110T041445Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Credential={{vault:aws-access-key}}%2F20251110%2Fap-northeast-2%2Fs3%2Faws4_request&X-Amz-Signature=579dcbfad7c24f269301af64ec215a1e11c377b7b0239ac88f3d21f50ce54bf5"
      },
      {
        "mockDataKey": 2,
        "status": "COMPLETED",
        "versionKey": 1,
        "rowCount": 100,
        "fileName": "mock_data_v1_0_0_16990123456456.sql",
        "downloadUrl": "https://yaldi-bucket.s3.ap-northeast-2.amazonaws.com/mock-data/mock_data_v1_0_0_1699012345678.sql?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20251110T041445Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Credential={{vault:aws-access-key}}%2F20251110%2Fap-northeast-2%2Fs3%2Faws4_request&X-Amz-Signature=579dcbfad7c24f269301af64ec215a1e11c377b7b0239ac88f3d21f50ce54bf5"
      },
    ],
    createAt: new Date('2025-05-01T10:00:00Z'),
    updatedAt: new Date('2025-11-01T12:00:00Z'),
  }

  // 줄바꿈 문자를 <br/>로 변환하는 함수
  const renderWithLineBreaks = (text: string | null | undefined): ReactNode => {
    if (!text) {
      return null;
    }

    // 1. 문자열을 '\n'을 기준으로 분리하여 배열을 만듭니다.
    const lines = text.split('\n');

    // 2. 분리된 배열을 순회하며 각 라인 뒤에 <br />을 삽입합니다.
    return lines.map((line, index) => (
      <Fragment key={index}>
        {/* 현재 라인 텍스트 */}
        {line}

        {/* 마지막 줄이 아닐 경우에만 <br /> 삽입 */}
        {index < lines.length - 1 && <br />}
      </Fragment>
    ));
  };


  const [version, setVersion] = React.useState<VersionItem>({
    status: 'QEUED',
    aiAdvise: "",
    versionKey: 0,
    versionName: '',
    description: '',
    isPublic: false,
    mySql: "",
    postgres: "",
    dummyDataList: [],
    createAt: new Date(),
    updatedAt: new Date(),

  });
  const [isOpenEditModal, setIsOpenEditModal] = React.useState<boolean>(false);
  const [isOpenDummyModal, setIsOpenDummyModal] = React.useState<boolean>(false);
  const [isOpenRollbackModal, setIsOpenRollbackModal] = React.useState<boolean>(false);
  const [isOpenDeleteModal, setIsOpenDeleteModal] = React.useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = React.useState<'mySql' | 'postgres'>('mySql');
  const [buttonText, setButtonText] = React.useState(<CopyIcon />);
  const [isAiContentOpen, setIsAiContentOpen] = React.useState<boolean>(false);

  React.useEffect(() => {
    setVersion(dymmyVersionItem);
  }, [projectKey, versionKey]);

  React.useEffect(() => {
    // dataModelKey로 상세 정보 요청
    // setDataModel(요청_결과);
  }, []);


  const handelEditSubmit = (name: string, description: string) => {
    // 수정 요청
    console.log(`[버전 수정 요청] 이름: ${name}, 설명: ${description}`);
    // setDataModel(수정_결과);
    setVersion(prev => prev ? { ...prev, versionName: name, description, updatedAt: new Date() } : prev);
  }

  const handleDeleteConfirm = () => {
    // 삭제 요청
    console.log(`[데이터 모델 삭제 요청] 데이터 모델 키: ${versionKey}`);
    // 목록 페이지로 이동
    navigate(`/project/${projectKey}/version`, { replace: true });
  }

  const handleClickDelete = () => {
    setIsOpenDeleteModal(true);
  }

  const STATUS_CONTENT: React.ReactNode = (() => {
    switch (version.status) {
      case "SUCCESS":
        return (<div className="flex gap-1"><SuccessIcon />정상적인 빌드가 가능합니다.</div>);
      case "WARNING":
        return (<div className="flex gap-1"><WarningIcon />오류가 발견되었습니다.</div>);
      case "FAILED":
        return (<div className="flex gap-1"><FailIcon />빌드에 실패했습니다.</div>);
      case "CANCELED":
        return (<div className="flex gap-1"><CanceledIcon />검토가 취소되었습니다.</div>);
      default:
        return (<div className="flex gap-1"><WaitingIcon />대기 중입니다.</div>); // 반드시 default 값과 반환(return)을 명시해야 합니다.
    }
  })(); // 💡 함수를 정의하고 즉시 호출 (())


  const contentToCopy = !version
    ? ""
    : selectedLanguage === 'mySql'
      ? version.mySql
      : version.postgres;

  // 텍스트 복사 핸들러
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contentToCopy);
      setButtonText(<CheckIcon />); // 텍스트 변경

      // 1.5초 후 원래 텍스트로 복원
      setTimeout(() => {
        setButtonText(<CopyIcon />);
      }, 1500);

    } catch (err) {
      setButtonText(<CopyIcon />);
      console.error("텍스트 복사 실패:", err);
    }
  };

  const handleToggle = () => {
    // isPublic 바꾸는 요청(versionKey, !versionList.versionKey.isPublic)
    setVersion(prev => prev ? { ...prev, isPublic: !prev.isPublic, updatedAt: new Date() } : prev);
  };

  const handleSubmitDummydata = async (count: number) => {
    // count를 인자로 받으며, setVersion은 클로저를 통해 접근합니다.

    // 1. API 요청 시뮬레이션: 비동기 처리
    console.log(`[API 요청] 더미 데이터 ${count}개 생성 요청 시작`);
    
    // 실제로는 await axios.post('/generate-data', { count });
    // UX를 위해 1초간 지연 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    // 2. 새로운 더미 데이터 객체 생성 (API 응답이라고 가정)
    const newDummydata: DummyDataItem = {
      // mockDataKey는 유니크해야 하므로 Date.now()를 사용합니다.
      "mockDataKey": Date.now(), 
      "status": "COMPLETED",
      "versionKey": 1,
      "rowCount": count, // 💡 사용자가 입력한 count 반영
      "fileName": `mock_data_v${count}_${Date.now()}.sql`,
      "downloadUrl": "https://yaldi-bucket.s3.ap-northeast-2.amazonaws.com/mock-data/..."
    };

    // 3. setVersion 상태 업데이트 (불변성 유지)
    setVersion(prev => {
        // prev가 null (또는 undefined)이면 상태를 변경하지 않고 그대로 반환합니다.
        if (!prev) {
            return prev;
        }

        return {
            ...prev, // 기존 version 객체의 다른 속성 유지
            // 💡 스프레드 연산자(...)를 사용하여 새 배열을 생성하고 newDummydata를 추가
            dummyDataList: [...prev.dummyDataList, newDummydata] 
        };
    });
    
    console.log(`[API 응답 완료] 더미 데이터 ${count}개 추가됨.`);
}



  const onClickDownloadLink = React.useCallback((srcUrl: string, name: string) => {
    fetch(srcUrl, { method: 'GET' }).then((res) => res.blob()).then((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
      a.remove();
    }).catch((err) => {
      console.error('err', err);
    });
  }, []);

  const handleMoreAiContent = () => {
    setIsAiContentOpen(prev => !prev);
  }

  const handleClickRollback = () => {
    setIsOpenRollbackModal(true);
  }

  const handleClickCreateDummy = () => {
    setIsOpenDummyModal(true);
  }

  const handleRollbackConfirm = () => {
    // 롤백 요청 (projectKey, versionKey);
    console.log(`version ${versionKey} 로 rollback`);
  }


  return (
    <div className="flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-7 gap-10 text-my-black">

      {/* 모달들 */}
      <EditVersionModal
        isOpen={isOpenEditModal}
        name={version ? version.versionName : ""}
        description={version ? version.description : ""}
        onClose={() => setIsOpenEditModal(false)}
        onSubmit={handelEditSubmit}
        onClickDelete={handleClickDelete}
      />
      <DeleteVersionModal
        isOpen={isOpenDeleteModal}
        onClose={() => setIsOpenDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
      />
      <DummyDataModal
        isOpen={isOpenDummyModal}
        onClose={() => setIsOpenDummyModal(false)}
        onSubmit={handleSubmitDummydata}
      />
      <RollbackModal
      isOpen={isOpenRollbackModal}
      onClose={() => setIsOpenRollbackModal(false)}
      onConfirm={handleRollbackConfirm}
      />

      {/* 상단 제목 */}
      <div className="flex flex-col w-full gap-1">
        <div className="flex w-full justify-start gap-[5px]">
          <div className="text-2xl font-bold">
            {version ? version.versionName : "데이터 모델 이름"}
          </div>
          <button
            onClick={() => setIsOpenEditModal(true)}
          >
            <EditIcon />
          </button>
        </div>
        <div className="text-sm text-gray-500">최종 수정일시: {version?.updatedAt?.toLocaleString()}</div>
      </div>

      {/* 목록 */}

      {/* AI 검증 부분 */}
      <div className="w-full flex flex-col gap-0">
        <div className="w-full border-b border-my-border text-xl font-bold  py-2">
          AI 검증 결과
        </div>
        <div className="w-full py-4 text-my-black text-md">
          {STATUS_CONTENT}
        </div>
        {["WARNING", "FAILED"].includes(version.status) && (isAiContentOpen ? (<div className="flex w-full max-w-[1153px] rounded-2xl border border-my-border p-4 text-base justify-between items-start">
          <div className="w-11/12 break-all">
            {version.aiAdvise}
          </div>
          <button onClick={handleMoreAiContent}>
            <UpIcon />
          </button>
        </div>) : (<div className="flex w-full max-w-[1153px] rounded-2xl border border-my-border p-4 text-base justify-between items-start">
          <div className="w-11/12 truncate">
            {version.aiAdvise}
          </div>
          <button onClick={handleMoreAiContent}>
            <DownIcon />
          </button>
        </div>))}
      </div>

      {/* 설명 부분 */}
      {version.description && <div className="w-full flex flex-col gap-1">
        <div className="w-full border-b border-my-border text-xl font-bold  py-2">
          설명
        </div>
        <div className="w-full py-4 text-my-black text-md">
          {version.description}
        </div>
      </div>
      }

      {/* 공개 여부 부분 */}
      {version.description && <div className="w-full flex flex-col gap-1">
        <div className="w-full border-b border-my-border text-xl font-bold  py-2">
          공개 여부
        </div>
        <div className="w-full py-4 text-my-black text-md">
          <div className="flex w-full h-full items-center justify-start">
            <ToggleButton isOn={version.isPublic} onToggle={handleToggle} className="h-[30px]" />
          </div>
        </div>
      </div>
      }

      {/* diff 부분 */}

      {/* 더미 데이터 부분 */}
      <div className="w-full flex flex-col gap-3">
        <div className="flex w-full border-b border-my-border items-center gap-2 py-2">
          <div className="text-xl font-bold">
            더미 데이터
          </div>
          <button onClick={handleClickCreateDummy}>
            <AddIcon />
          </button>
        </div>
        {/* 더미데이터 목록 */}
        <div className="relative flex w-full flex-col gap-2 justify-center">
          {version.dummyDataList.map((item) => (
            <a key={item.mockDataKey} href="" onClick={() => onClickDownloadLink(item.fileName, item.downloadUrl)} className="flex gap-2 text-gray-600 text-sm underline">
              <DownloadIcon className="h-5 w-5" />
              {item.fileName}
            </a>
          ))}
        </div>
      </div>


      {/* 코드 부분 */}
      <div className="w-full flex flex-col gap-3">
        <div className="w-full border-b border-my-border text-xl font-bold  py-2">
          복사하기
        </div>
        {/* 타입 고르는 버튼 부분 */}
        <div className="flex items-center gap-2">
          {selectedLanguage === 'mySql' ? (
            <FilledButton
              label="mySql"
              onClick={() => setSelectedLanguage('mySql')}
              size="px-3 py-2 text-xs"
            />
          ) : (
            <LinedButton
              label="mySql"
              onClick={() => setSelectedLanguage('mySql')}
              size="px-3 py-2 text-xs"
            />
          )}
          {selectedLanguage === 'postgres' ? (
            <FilledButton
              label="postgres"
              onClick={() => setSelectedLanguage('postgres')}
              size="px-3 py-2 text-xs"
            />
          ) : (
            <LinedButton
              label="postgres"
              onClick={() => setSelectedLanguage('postgres')}
              size="px-3 py-2 text-xs"
            />
          )}

        </div>
        {/* 코드 보여주고 복사하는 부분 */}
        <div className="relative flex w-full">
          <code className="bg-gray-200 rounded-xl p-4 w-full text-my-black text-md">
            {!version ? "코드" : selectedLanguage === 'postgres' ? renderWithLineBreaks(version.postgres) : renderWithLineBreaks(version.mySql)}
          </code>
          <button className="absolute top-3 right-3"
            onClick={handleCopy}>
            {buttonText}
          </button>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="w-full justify-start flex gap-2">
        <FilledButton
          label="목록으로"
          onClick={() => navigate(-1)}
        />
        <FilledButton
          label="이 버전으로 되돌리기"
          onClick={handleClickRollback}
        />
      </div>

    </div >
  );
};

export default VersionDetailPage;
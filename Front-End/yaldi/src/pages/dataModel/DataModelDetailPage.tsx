import React, { Fragment, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DataModelEditModal from "./EditDataModelModal";
import DeleteDataModelModal from "./DeleteDataModelModal";

import EditIcon from "../../assets/icons/edit_icon.svg?react";
import FilledButton from "../../components/common/FilledButton";
import LinedButton from "../../components/common/LinedButton";
import CopyIcon from "../../assets/icons/copy_icon.svg?react";
import CheckIcon from "../../assets/icons/check_icon.svg?react";

interface DataModelItem {
  // 임의로 적은 것.
  dataModelKey: number;
  name: string;
  type: string;
  description: string;
  // sourceVersion: string;
  typeScript: string;
  java: string;
  relatedEntities: string[];
  createAt: Date;
  updatedAt?: Date;
}

const DataModelDetailPage: React.FC = () => {

  const navigate = useNavigate();
  const projectKey = useParams().projectKey || 0;
  const dataModelKey = useParams().dataModelKey || 0;

  // 더미 데이터
  const dummyDataModelItem: DataModelItem = {
    dataModelKey: 101,
    name: 'UserAccount',
    type: 'entity',
    // sourceVersion: '1.0.0',
    typeScript: `interface UserProfile {
        id: number;
      username: string;
      email: string;
      isVerified: boolean;
     bio : string;
  }`,
    java: `public class UserSummaryDto {
    private Long userId;
    private String nickname;
    private String profileImageUrl;
    private boolean hasUnreadNotifications;
}`,
    description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
    relatedEntities: ['UserSession', 'UserProfile', 'Team'],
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


  // 타입에 따라 완성된 Tailwind 클래스를 반환하는 함수
  const getBackgroundColorClass = (dataType: string): string => {
    switch (dataType) {
      case "entity":
        return "bg-purple-100";
      case "requestDto":
        return "bg-green-100";
      case "responseDto":
        return "bg-orange-100";
      default:
        return "bg-gray-100";
    }
  };


  const [dataModel, setDataModel] = React.useState<DataModelItem>();
  const [isOpenEditModal, setIsOpenEditModal] = React.useState<boolean>(false);
  const [isOpenDeleteModal, setIsOpenDeleteModal] = React.useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = React.useState<'java' | 'typeScript'>('typeScript');
  const [buttonText, setButtonText] = React.useState(<CopyIcon />);

  React.useEffect(() => {
    setDataModel(dummyDataModelItem);
  }, [projectKey, dataModelKey]);

  React.useEffect(() => {
    // dataModelKey로 상세 정보 요청
    // setDataModel(요청_결과);
  }, []);

  const typeClass = dataModel
    ? getBackgroundColorClass(dataModel.type)
    : "bg-gray-100 text-gray-800";


  const handelEditSubmit = (name: string, description: string) => {
    // 수정 요청
    console.log(`[데이터 모델 수정 요청] 이름: ${name}, 설명: ${description}`);
    // setDataModel(수정_결과);
    setDataModel(prev => prev ? { ...prev, name, description, updatedAt: new Date() } : prev);
  }

  const handleDeleteConfirm = () => {
    // 삭제 요청
    console.log(`[데이터 모델 삭제 요청] 데이터 모델 키: ${dataModelKey}`);
    // 목록 페이지로 이동
    navigate(-1);
  }

  const handleClickDelete = () => {
    setIsOpenDeleteModal(true);
  }

  const contentToCopy = !dataModel
    ? ""
    : selectedLanguage === 'typeScript'
      ? dataModel.typeScript
      : dataModel.java;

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

  return (
    <div className="flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-7 gap-6 text-my-black">

      {/* 모달들 */}
      <DataModelEditModal
        isOpen={isOpenEditModal}
        name={dataModel ? dataModel.name : ""}
        description={dataModel ? dataModel.description : ""}
        onClose={() => setIsOpenEditModal(false)}
        onSubmit={handelEditSubmit}
        onClickDelete={handleClickDelete}
      />
      <DeleteDataModelModal
        isOpen={isOpenDeleteModal}
        onClose={() => setIsOpenDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        />

      {/* 상단 제목 */}
      <div className="flex flex-col w-full gap-1">
        <div className={`w-fit rounded-lg px-2 py-1 text-sm font-semibold ${typeClass}`}>
          {dataModel ? dataModel.type : "데이터 모델 타입"}
        </div>
        <div className="flex w-full justify-start gap-[5px]">
          <div className="text-2xl font-bold">
            {dataModel ? dataModel.name : "데이터 모델 이름"}
          </div>
          <button
            onClick={() => setIsOpenEditModal(true)}
          >
            <EditIcon />
          </button>
        </div>
        <div className="text-sm text-gray-700">최종 수정일시: {dataModel?.updatedAt?.toLocaleString()}</div>
      </div>

      {/* 목록 */}
      {/* 설명 부분 */}
      <div className="w-full flex flex-col gap-1">
        <div className="w-full border-b border-my-border text-lg font-bold ">
          설명
        </div>
        <div className="w-full py-4 text-my-black text-md">
          {dataModel ? dataModel.description : "데이터 모델 설명"}
        </div>
      </div>
      {/* 버전 부분 */}
      {/* <div className="w-full flex flex-col gap-1">
        <div className="w-full border-b border-my-border text-lg font-bold ">
          버전
        </div>
        <div className="w-full py-4 text-my-black text-md">
          {dataModel ? dataModel.sourceVersion : "데이터 모델 버전"}
        </div>
      </div> */}

      {/* 코드 부분 */}
      <div className="w-full flex flex-col gap-3">
        <div className="w-full border-b border-my-border text-lg font-bold ">
          복사하기
        </div>
        {/* 타입 고르는 버튼 부분 */}
        <div className="flex items-center gap-2">
          {selectedLanguage === 'typeScript' ? (
            <FilledButton
              label="TypeScript"
              onClick={() => setSelectedLanguage('typeScript')}
              size="px-3 py-2 text-xs"
            />
          ) : (
            <LinedButton
              label="TypeScript"
              onClick={() => setSelectedLanguage('typeScript')}
              size="px-3 py-2 text-xs"
            />
          )}
          {selectedLanguage === 'java' ? (
            <FilledButton
              label="Java"
              onClick={() => setSelectedLanguage('java')}
              size="px-3 py-2 text-xs"
            />
          ) : (
            <LinedButton
              label="Java"
              onClick={() => setSelectedLanguage('java')}
              size="px-3 py-2 text-xs"
            />
          )}

        </div>
        {/* 코드 보여주고 복사하는 부분 */}
        <div className="relative flex w-full">
          <code className="bg-gray-200 rounded-xl p-4 w-full text-my-black text-md">
            {!dataModel ? "코드" : selectedLanguage === 'typeScript' ? renderWithLineBreaks(dataModel.typeScript) : renderWithLineBreaks(dataModel.java)}
          </code>
          <button className="absolute top-3 right-3"
            onClick={handleCopy}>
            {buttonText}
          </button>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="w-full justify-start">
        <FilledButton
          label="목록으로"
          onClick={() => navigate(-1)}
        />
      </div>

    </div>
  );
};

export default DataModelDetailPage;
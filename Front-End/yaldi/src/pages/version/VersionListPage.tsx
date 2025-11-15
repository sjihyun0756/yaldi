import React from "react";
import {
  useNavigate,
  useParams
} from "react-router-dom";
import Pagination from "../../components/common/Pagination";
import type { PaginationInfo } from "../../types/pagination";
import ToggleButton from "../../components/common/ToggleButton";
import { apiController } from "../../apis/apiController";

import SuccessIcon from '../../assets/icons/build_success_icon.svg?react';
import FailIcon from "../../assets/icons/build_fail_icon.svg?react";
import WarningIcon from "../../assets/icons/build_warning_icon.svg?react";
import CanceledIcon from "../../assets/icons/build_cancel_icon.svg?react";
import WaitingIcon from "../../assets/icons/wait_icon.svg?react";
import { useAuthStore } from "../../stores/authStore";
// import Swal from "sweetalert2";


interface VersionItem {
  versionKey: number;
  projectKey: number;
  name: string;
  description: string;
  isPublic: boolean;
  designVerificationStatus: string;
  createdAt: string;
  updatedAt: string;
}

const VersionListPage: React.FC = () => {

  const navigate = useNavigate();
  const projectKey = Number(useParams().projectKey) || 0;
  const setProjectKey = useAuthStore((state) => state.setProjectKey);

  // 더미 데이터
  const dummyVersionList: VersionItem[] = [
    {
      "versionKey": 8,
      "projectKey": 1,
      "name": "v1.0.0-test",
      "description": "블로그 시스템 테스트 스키마",
      "isPublic": false,
      "designVerificationStatus": "SUCCESS",
      "createdAt": "2025-11-11T08:05:02.272991Z",
      "updatedAt": "2025-11-11T08:05:02.272991Z"
    },
    {
      "versionKey": 3,
      "projectKey": 1,
      "name": "v1.2.0",
      "description": "주문 상태 관리 개선",
      "isPublic": false,
      "designVerificationStatus": "RUNNING",
      "createdAt": "2025-11-09T08:04:59.721626Z",
      "updatedAt": "2025-11-10T08:04:59.721626Z"
    },
    {
      "versionKey": 2,
      "projectKey": 1,
      "name": "v1.1.0",
      "description": "결제 테이블 및 PG연동 추가",
      "isPublic": true,
      "designVerificationStatus": "SUCCESS",
      "createdAt": "2025-10-24T08:04:59.721626Z",
      "updatedAt": "2025-10-24T08:04:59.721626Z"
    },
    {
      "versionKey": 1,
      "projectKey": 1,
      "name": "v1.0.0",
      "description": "이커머스 초기 스키마 설계",
      "isPublic": true,
      "designVerificationStatus": "SUCCESS",
      "createdAt": "2025-10-23T08:04:59.721626Z",
      "updatedAt": "2025-10-23T08:04:59.721626Z"
    },
  ];

  const dummyPaginationInfo: PaginationInfo = {
    currentPage: 0,
    size: 10,
    totalElements: 1,
    hasNext: false,
  };

  const STATUS_ICON = (designVerificationStatus: string) => {
    switch (designVerificationStatus) {
      case "SUCCESS":
        return (<SuccessIcon />);
      case "WARNING":
        return (<WarningIcon />);
      case "FAILED":
        return (<FailIcon />);
      case "CANCELED":
        return (<CanceledIcon />);
      default:
        return (<WaitingIcon />);
    }
  }; // 💡 함수를 정의하고 즉시 호출 (())

  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [versionList, setVersionList] = React.useState<VersionItem[]>([]);
  const [pageInfo, setPagiInfo] = React.useState<PaginationInfo>({
    currentPage: 0,
    size: 10,
    totalElements: 0,
    hasNext: false,
  });


  const handleItemClick = (versionKey: number) => {
    navigate(`/version/${versionKey}`);
  }

  // isPublic 토글
  const handleToggle = async (versionKey: number, newIsPublic: boolean) => {
    // isPublic 바꾸는 요청(versionKey, !versionList.versionKey.isPublic)
    try {
      await apiController({
        url: `/api/v1/projects/${encodeURIComponent(projectKey)}/versions/${encodeURIComponent(versionKey)}/visibility`,
        method: 'patch',
        data: {
          isPublic: newIsPublic,
        }
      })
      setVersionList((prev) => prev.map(i => i.versionKey === versionKey ? { ...i, isPublic: !i.isPublic } : i));
    } catch (err) {
      console.log("토글실패", err);
      // Swal.fire({
      //   text: "일시적인 오류로 인하여 요청에 실패했습니다.",
      // })
      setVersionList((prev) => prev.map(i => i.versionKey === versionKey ? { ...i, isPublic: !i.isPublic } : i));
    }
  }

  React.useEffect(() => {
    setProjectKey(projectKey);
    // 이 프로젝트의 버전 목록 다 요청 api, 페이지네이션?
    const getVersionList = async () => {
      try {
        const response = await apiController({
          url: ` /api/v1/projects/${encodeURIComponent(projectKey)}/versions`,
          method: 'get',
          // params: {
          //   page: currentPage,
          //   size: 10,
          // },
        })
        console.log("목록 불러오기 성공");

        setVersionList(response.data.resulst);
        setPagiInfo(dummyPaginationInfo);
        // setVersionList(response.data.result.data);
        // setPagiInfo(response.data.result.meta);
      } catch (err) {
        console.log("목록 불러오기 실패:", err);
        setVersionList(dummyVersionList);

      }
    };

    getVersionList();
  }, [projectKey, currentPage]);

  return (
    <div className="relative flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-4 gap-4 text-my-black">

      {/* 상단 제목 및 필터 */}
      <div className="flex flex-col w-full justify-start gap-[5px]">
        <div className="text-xl font-bold">
          버전
        </div>
      </div>

      {/* 목록 */}
      <div className="w-full border border-my-border rounded-2xl p-1">
        <table className="w-full border-separate border-spacing-y-0.5 table-fixed">
          <colgroup>
            <col style={{ width: '10%' }} />  {/* 상태 */}
            <col style={{ width: '20%' }} />  {/* 버전명 */}
            <col style={{ width: '45%' }} />  {/* 설명 */}
            <col style={{ width: '15%' }} />  {/* 생성일 */}
            <col style={{ width: '10%' }} />  {/* 공개여부 */}
          </colgroup>
          <thead className="text-md fond-semibold ">
            <tr>
              <th className="p-3 pl-10 text-left border-b border-my-border" scope="col">상태</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">버전명</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">설명</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">생성일</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">공개여부</th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {versionList.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center">데이터가 없습니다.</td>
              </tr>
            ) : (
              versionList.map((item) => (
                <tr key={item.versionKey} className="h-[44px] overflow-hidden hover:bg-light-blue">
                  <td className="p-2 pl-10 text-left rounded-l-xl">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {STATUS_ICON(item.designVerificationStatus)}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.name}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.description}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-2 text-left rounded-r-xl h-full items-center">
                    <div className="flex w-full h-full items-center justify-start">
                      <ToggleButton isOn={item.isPublic} onToggle={() => { handleToggle(item.versionKey, !item.isPublic); }} className="h-[30px]" />
                    </div>

                  </td>
                </tr>
              )
              ))}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {pageInfo.totalElements > 0 && <Pagination totalPages={Math.ceil(pageInfo.totalElements / pageInfo.size)} currentPage={currentPage} onPageChange={(page: number) => setCurrentPage(page)} className="absolute top-[645px]" />}

    </div>
  );
};

export default VersionListPage;
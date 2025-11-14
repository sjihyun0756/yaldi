import { create } from 'zustand';
import type { DataModel } from '../types/dataModel';
import type { LongPaginationInfo } from '../types/pagination';

interface DmResponse {
  data: DataModel[];
  meta: LongPaginationInfo;
}

const initialDataModels:DmResponse = {
  "data": [
    {
    "modelKey": 1,
    "projectKey": 1,
    "name": "MemberEntity",
    "type": "ENTITY",
    "syncStatus": "IN_SYNC",
    "syncMessage": "동기화됨",
    "lastSyncedAt": "2025-10-26T05:41:07.800089Z",
    "code": {
      "java": "package com.example.entity;\n\nimport jakarta.persistence.*;\nimport java.time.LocalDateTime;\nimport lombok.*;\n\n/**\n * MemberEntity - 회원\n *\n * <p>테이블: members</p>\n */\n@Entity\n@Table(name = \"members\")\n@Getter\n@Setter\n@NoArgsConstructor\n@AllArgsConstructor\n@Builder\npublic class MemberEntity {\n\n    /**\n     * 회원ID - 회원 고유 식별자\n     */\n    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n    @Column(name = \"member_id\", nullable = false, unique = true)\n    private Long memberId;\n\n    /**\n     * 이메일 - 회원 이메일 주소\n     */\n    @Column(name = \"email\", length = 255, nullable = false, unique = true)\n    private String email;\n\n    /**\n     * 이름 - 회원 이름\n     */\n    @Column(name = \"name\", length = 50, nullable = false)\n    private String name;\n\n    /**\n     * 가입일시 - 가입 일시\n     */\n    @Column(name = \"created_at\", nullable = false)\n    private LocalDateTime createdAt;\n}\n",
      "typescript": "/**\n * MemberEntity - 회원\n *\n * 테이블: members\n */\nexport interface MemberEntity {\n  /**\n   * 회원ID - 회원 고유 식별자\n   */\n  memberId: number;\n\n  /**\n   * 이메일 - 회원 이메일 주소\n   */\n  email: string;\n\n  /**\n   * 이름 - 회원 이름\n   */\n  name: string;\n\n  /**\n   * 가입일시 - 가입 일시\n   */\n  createdAt: Date;\n}\n"
    },
    "columns": [
      {
        "columnKey": 1,
        "tableKey": 1,
        "tableName": "members",
        "logicalName": "회원ID",
        "physicalName": "member_id",
        "dataType": "BIGINT",
        "dataDetail": null,
        "isNullable": false,
        "isPrimaryKey": true,
        "isForeignKey": false,
        "isUnique": true,
        "alias": "memberId"
      },
      {
        "columnKey": 2,
        "tableKey": 1,
        "tableName": "members",
        "logicalName": "이메일",
        "physicalName": "email",
        "dataType": "VARCHAR",
        "dataDetail": [
          "255"
        ],
        "isNullable": false,
        "isPrimaryKey": false,
        "isForeignKey": false,
        "isUnique": true,
        "alias": "email"
      },
      {
        "columnKey": 3,
        "tableKey": 1,
        "tableName": "members",
        "logicalName": "이름",
        "physicalName": "name",
        "dataType": "VARCHAR",
        "dataDetail": [
          "50"
        ],
        "isNullable": false,
        "isPrimaryKey": false,
        "isForeignKey": false,
        "isUnique": false,
        "alias": "name"
      },
      {
        "columnKey": 5,
        "tableKey": 1,
        "tableName": "members",
        "logicalName": "가입일시",
        "physicalName": "created_at",
        "dataType": "TIMESTAMP",
        "dataDetail": null,
        "isNullable": false,
        "isPrimaryKey": false,
        "isForeignKey": false,
        "isUnique": false,
        "alias": "createdAt"
      }
    ],
    "relatedTables": [
      {
        "tableKey": 1,
        "physicalName": "members",
        "logicalName": "회원",
        "displayName": "members (회원)"
      }
    ],
    "createdAt": "2025-10-26T05:41:07.800089Z",
    "updatedAt": "2025-10-26T05:41:07.800089Z"
  }
  ],
  "meta": {
    "page": 0,
    "size": 10,
    "numberOfElements": 5,
    "totalElements": 5,
    "totalPages": 1,
    "first": true,
    "last": true,
    "empty": false,
    "sort": {
      "sorted": true,
      "unsorted": false,
      "empty": false
    }
  }
}

interface DataModelStore {
  dataModels: DataModel[];
  addDataModels: (items: DataModel[]) => void;
  updateDataModel: (
    dataModelKey: number,
    updates: Partial<Omit<DataModel, 'dataModelKey'>>,
  ) => void;
  deleteDataModel: (dataModelKey: number) => void;
  getNextKey: () => number;
}

const generateNextKey = (items: DataModel[]): number => {
  const maxKey = items.reduce(
    (max, item) => (item.modelKey > max ? item.modelKey : max),
    0,
  );
  const timestampKey = Date.now();
  return Math.max(maxKey + 1, timestampKey);
};

export const useDataModelStore = create<DataModelStore>((set, get) => ({
  dataModels: initialDataModels.data,
  addDataModels: (items) =>
    set((state) => ({
      dataModels: [...items, ...state.dataModels],
    })),
  updateDataModel: (dataModelKey, updates) =>
    set((state) => ({
      dataModels: state.dataModels.map((item) =>
        item.modelKey === dataModelKey ? { ...item, ...updates } : item,
      ),
    })),
  deleteDataModel: (dataModelKey) =>
    set((state) => ({
      dataModels: state.dataModels.filter(
        (item) => item.modelKey !== dataModelKey,
      ),
    })),
  getNextKey: () => generateNextKey(get().dataModels),
}));

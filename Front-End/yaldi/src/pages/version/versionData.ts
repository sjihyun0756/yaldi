// 버전별 더미 데이터 import
import ver1Sql from './ver1 sql.txt?raw';
import ver2Sql from './ver2 sql.txt?raw';
import ver3Sql from './ver3 sql.txt?raw';
import verdiff1 from './verdiff-1.json';
import verdiff2 from './verdiff-2.json';

import type { Diff } from '../../utils/schemaDiffParser';

export interface VersionDataItem {
  sql: string;
  diff: Diff | null;
}

// versionKey를 키로 하는 버전 데이터 맵
export const VERSION_DATA: Record<number, VersionDataItem> = {
  87: {
    sql: ver1Sql,
    diff: null
  },
  88: {
    sql: ver2Sql,
    diff: verdiff1.result as Diff
  },
  89: {
    sql: ver3Sql,
    diff: verdiff2.result as Diff
  },
};

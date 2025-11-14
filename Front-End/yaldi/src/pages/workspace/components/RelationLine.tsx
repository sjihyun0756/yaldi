import React from 'react';
import type { WorkspaceRelation, WorkspaceTable } from '../WorkSpace';

type RelationLineProps = {
  relation: WorkspaceRelation;
  tables: WorkspaceTable[];
  zoom: number;
  pan: { x: number; y: number };
  onDelete?: (relationId: string) => void;
  onHoverChange?: (relationId: string | null) => void;
};

// 카디널리티를 왼쪽/오른쪽으로 파싱 (아이콘 모양대로)
// 왼쪽은 항상 직선 |, 오른쪽이 아이콘 모양
const parseCardinality = (cardinality: string): { left: string; right: string } => {
  // 1-relation: | ——— |
  if (cardinality === '1') return { left: '1', right: '1' };
  // 11-relation: | ——— |
  if (cardinality === '11') return { left: '1', right: '1' };
  // 13-relation: | ——— <
  if (cardinality === '13') return { left: '1', right: 'N' };
  // 01-relation: | ——— ○|
  if (cardinality === '01') return { left: '1', right: '0..1' };
  // 01-1-relation: | ——— <
  if (cardinality === '01-1') return { left: '1', right: 'N' };
  // 013-relation: | ——— ○<
  if (cardinality === '013') return { left: '1', right: '0..N' };
  return { left: '1', right: '1' };
};

// 테이블 크기 상수
const TABLE_WIDTH = 300;
const TABLE_HEIGHT = 200;

// 직사각형과 선의 교차점 계산
const getRectIntersection = (
  rectX: number,
  rectY: number,
  rectWidth: number,
  rectHeight: number,
  lineStartX: number,
  lineStartY: number,
  lineEndX: number,
  lineEndY: number,
): { x: number; y: number } => {
  const centerX = rectX + rectWidth / 2;
  const centerY = rectY + rectHeight / 2;

  // 선의 방향 벡터
  const dx = lineEndX - lineStartX;
  const dy = lineEndY - lineStartY;

  // 중심에서 목표 지점으로의 방향
  const angle = Math.atan2(dy, dx);

  // 직사각형의 경계와 교차점 찾기
  const halfWidth = rectWidth / 2;
  const halfHeight = rectHeight / 2;

  // 각도에 따라 어느 변과 교차하는지 결정
  const absAngle = Math.abs(angle);
  const tan = Math.abs(Math.tan(angle));

  let intersectX = centerX;
  let intersectY = centerY;

  if (tan <= halfHeight / halfWidth) {
    // 좌우 변과 교차
    if (angle >= -Math.PI / 2 && angle <= Math.PI / 2) {
      // 오른쪽 변
      intersectX = rectX + rectWidth;
      intersectY = centerY + halfWidth * tan * Math.sign(angle);
    } else {
      // 왼쪽 변
      intersectX = rectX;
      intersectY = centerY - halfWidth * tan * Math.sign(angle);
    }
  } else {
    // 상하 변과 교차
    if (angle >= 0) {
      // 아래쪽 변
      intersectX = centerX + halfHeight / tan;
      intersectY = rectY + rectHeight;
    } else {
      // 위쪽 변
      intersectX = centerX - halfHeight / tan;
      intersectY = rectY;
    }
  }

  return { x: intersectX, y: intersectY };
};

const RelationLine: React.FC<RelationLineProps> = ({
  relation,
  tables,
  zoom,
  pan,
  onDelete,
  onHoverChange,
}) => {
  const sourceTable = tables.find((t) => t.id === relation.sourceTableId);
  const targetTable = tables.find((t) => t.id === relation.targetTableId);

  if (!sourceTable || !targetTable) {
    return null;
  }

  // 테이블 중심점
  const sourceCenterX = sourceTable.x + TABLE_WIDTH / 2;
  const sourceCenterY = sourceTable.y + TABLE_HEIGHT / 2;
  const targetCenterX = targetTable.x + TABLE_WIDTH / 2;
  const targetCenterY = targetTable.y + TABLE_HEIGHT / 2;

  // Source 테이블과 선의 교차점
  const sourceIntersection = getRectIntersection(
    sourceTable.x,
    sourceTable.y,
    TABLE_WIDTH,
    TABLE_HEIGHT,
    sourceCenterX,
    sourceCenterY,
    targetCenterX,
    targetCenterY,
  );

  // Target 테이블과 선의 교차점
  const targetIntersection = getRectIntersection(
    targetTable.x,
    targetTable.y,
    TABLE_WIDTH,
    TABLE_HEIGHT,
    targetCenterX,
    targetCenterY,
    sourceCenterX,
    sourceCenterY,
  );

  const screenSourceX = sourceIntersection.x;
  const screenSourceY = sourceIntersection.y;
  const screenTargetX = targetIntersection.x;
  const screenTargetY = targetIntersection.y;

  // 선의 방향 벡터 계산
  const dx = screenTargetX - screenSourceX;
  const dy = screenTargetY - screenSourceY;
  const length = Math.sqrt(dx * dx + dy * dy);
  const unitX = dx / length;
  const unitY = dy / length;

  // 선의 스타일 결정 (식별: 실선, 비식별: 점선)
  const strokeDasharray = relation.type === 'identifying' ? '0' : '5,5';

  // 중간점 계산 (삭제 버튼 표시용)
  const midX = (screenSourceX + screenTargetX) / 2;
  const midY = (screenSourceY + screenTargetY) / 2;

  const [isHovered, setIsHovered] = React.useState(false);

  // 카디널리티 파싱
  const { left: leftCard, right: rightCard } = parseCardinality(relation.cardinality);

  // Crow's Foot 마커 렌더링 함수
  const renderCardinality = (
    x: number,
    y: number,
    dirX: number,
    dirY: number,
    cardinality: string,
    isLeft: boolean,
  ) => {
    const offset = 25; // 테이블에서 떨어진 거리
    const baseX = x + (isLeft ? dirX : -dirX) * offset;
    const baseY = y + (isLeft ? dirY : -dirY) * offset;

    const perpDirX = -dirY;
    const perpDirY = dirX;
    const color = isHovered ? '#3b82f6' : '#64748b';

    if (cardinality === '1') {
      // 1: 직선 하나 (|)
      return (
        <line
          x1={baseX + perpDirX * 8}
          y1={baseY + perpDirY * 8}
          x2={baseX - perpDirX * 8}
          y2={baseY - perpDirY * 8}
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    } else if (cardinality === 'N') {
      // N: 까마귀 발 (< 모양)
      const crowOffset = 10;
      const crowSpread = 10;
      return (
        <g>
          {/* 위쪽 가지 */}
          <line
            x1={baseX}
            y1={baseY}
            x2={baseX + (isLeft ? -dirX : dirX) * crowOffset + perpDirX * crowSpread}
            y2={baseY + (isLeft ? -dirY : dirY) * crowOffset + perpDirY * crowSpread}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* 아래쪽 가지 */}
          <line
            x1={baseX}
            y1={baseY}
            x2={baseX + (isLeft ? -dirX : dirX) * crowOffset - perpDirX * crowSpread}
            y2={baseY + (isLeft ? -dirY : dirY) * crowOffset - perpDirY * crowSpread}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* 중앙선 */}
          <line
            x1={baseX}
            y1={baseY}
            x2={baseX + (isLeft ? -dirX : dirX) * crowOffset}
            y2={baseY + (isLeft ? -dirY : dirY) * crowOffset}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    } else if (cardinality === '0..1') {
      // 0..1: 원(○) + 직선(|)
      const circleOffset = 10;
      const lineOffset = 18;
      return (
        <g>
          {/* 원 */}
          <circle
            cx={baseX + (isLeft ? dirX : -dirX) * circleOffset}
            cy={baseY + (isLeft ? dirY : -dirY) * circleOffset}
            r="5"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
          {/* 직선 */}
          <line
            x1={baseX + (isLeft ? dirX : -dirX) * lineOffset + perpDirX * 8}
            y1={baseY + (isLeft ? dirY : -dirY) * lineOffset + perpDirY * 8}
            x2={baseX + (isLeft ? dirX : -dirX) * lineOffset - perpDirX * 8}
            y2={baseY + (isLeft ? dirY : -dirY) * lineOffset - perpDirY * 8}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    } else if (cardinality === '0..N') {
      // 0..N: 원(○) + 까마귀 발(<)
      const circleOffset = 10;
      const crowOffset = 25;
      const crowSpread = 10;
      return (
        <g>
          {/* 원 */}
          <circle
            cx={baseX + (isLeft ? dirX : -dirX) * circleOffset}
            cy={baseY + (isLeft ? dirY : -dirY) * circleOffset}
            r="5"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
          {/* 까마귀 발 */}
          <line
            x1={baseX + (isLeft ? dirX : -dirX) * crowOffset}
            y1={baseY + (isLeft ? dirY : -dirY) * crowOffset}
            x2={baseX + (isLeft ? 0 : 0) + perpDirX * crowSpread}
            y2={baseY + (isLeft ? 0 : 0) + perpDirY * crowSpread}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1={baseX + (isLeft ? dirX : -dirX) * crowOffset}
            y1={baseY + (isLeft ? dirY : -dirY) * crowOffset}
            x2={baseX + (isLeft ? 0 : 0) - perpDirX * crowSpread}
            y2={baseY + (isLeft ? 0 : 0) - perpDirY * crowSpread}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1={baseX + (isLeft ? dirX : -dirX) * crowOffset}
            y1={baseY + (isLeft ? dirY : -dirY) * crowOffset}
            x2={baseX}
            y2={baseY}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    }
    return null;
  };

  return (
    <g
      onMouseEnter={() => {
        setIsHovered(true);
        onHoverChange?.(relation.id);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        onHoverChange?.(null);
      }}
    >
      {/* 투명한 굵은 선 (클릭 영역 확장용 및 호버 감지) */}
      <line
        x1={screenSourceX}
        y1={screenSourceY}
        x2={screenTargetX}
        y2={screenTargetY}
        stroke="transparent"
        strokeWidth="20"
        style={{ cursor: 'pointer' }}
      />

      {/* 왼쪽(Source) 카디널리티 */}
      {renderCardinality(screenSourceX, screenSourceY, unitX, unitY, leftCard, true)}

      {/* 오른쪽(Target) 카디널리티 */}
      {renderCardinality(screenTargetX, screenTargetY, unitX, unitY, rightCard, false)}

      {/* 삭제 버튼 (호버 시에만 표시) */}
      {isHovered && onDelete && (
        <g
          onClick={(e) => {
            e.stopPropagation();
            onDelete(relation.id);
          }}
          style={{ cursor: 'pointer' }}
        >
          <circle cx={midX} cy={midY} r="12" fill="#ef4444" />
          <text
            x={midX}
            y={midY + 5}
            fill="white"
            fontSize="14"
            fontWeight="bold"
            textAnchor="middle"
            style={{ pointerEvents: 'none' }}
          >
            ×
          </text>
        </g>
      )}
    </g>
  );
};

export default RelationLine;

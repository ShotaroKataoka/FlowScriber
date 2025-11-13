# SPEC Seed: State Management Refactoring

**Status**: Seed (未着手)  
**Priority**: Low  
**Created**: 2025-11-13

## Background

App.tsxが肥大化し、状態管理が複雑化している。

## Gap Analysis

### 問題点
- App.tsxに10個以上のuseState
- コールバック地獄の兆候（`setOnSettingsSaved(() => refresh)`）
- 単一責任原則の違反

### 現状
```typescript
// App.tsx
const [showOnboarding, setShowOnboarding] = useState(false);
const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
const [currentView, setCurrentView] = useState<View>('empty');
const [sessionId, setSessionId] = useState<string | null>(null);
// ... 10個以上
```

## Scope (想定)

### In Scope
- App.tsxの状態管理をContext/Reducerに集約
- 関連する状態をグループ化
- コールバック地獄の解消

### Out of Scope
- 機能追加
- UI変更

## Approach (候補)

1. **Context API**: シンプルな状態管理
2. **useReducer**: 複雑な状態遷移
3. **Zustand**: 軽量な状態管理ライブラリ

## Next Steps

1. 状態の依存関係を分析
2. グループ化の方針を決定
3. 段階的にリファクタリング

## Notes

- パフォーマンスへの影響を考慮
- 既存機能を壊さないこと

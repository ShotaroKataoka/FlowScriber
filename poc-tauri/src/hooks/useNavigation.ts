import { useState } from 'react';

type Page = 'projects' | 'record' | 'select' | 'export';

export type { Page };

export function useNavigation() {
  const [currentPage, setCurrentPage] = useState<Page>('projects');

  return {
    currentPage,
    setCurrentPage,
  };
}

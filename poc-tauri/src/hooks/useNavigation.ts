import { useState } from 'react';

export type Page = 'projects' | 'record' | 'select' | 'export';

export function useNavigation() {
  const [currentPage, setCurrentPage] = useState<Page>('projects');

  return {
    currentPage,
    setCurrentPage,
  };
}

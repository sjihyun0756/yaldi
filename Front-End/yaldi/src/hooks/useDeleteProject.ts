import { useState } from 'react';

interface UseDeleteProjectReturn {
  isDeleteModalOpen: boolean;
  projectKeyToDelete: number | null;
  openDeleteModal: (projectKey: number) => void;
  closeDeleteModal: () => void;
  confirmDelete: () => void;
}

export const useDeleteProject = (onDelete?: (projectKey: number) => void): UseDeleteProjectReturn => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectKeyToDelete, setProjectKeyToDelete] = useState<number | null>(null);

  const openDeleteModal = (projectKey: number) => {
    setProjectKeyToDelete(projectKey);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProjectKeyToDelete(null);
  };

  const confirmDelete = () => {
    if (projectKeyToDelete !== null) {
      onDelete?.(projectKeyToDelete);
      closeDeleteModal();
    }
  };

  return {
    isDeleteModalOpen,
    projectKeyToDelete,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  };
};

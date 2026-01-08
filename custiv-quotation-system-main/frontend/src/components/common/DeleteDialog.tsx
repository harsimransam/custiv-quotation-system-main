import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/uiStore';
import { useQuotationStore } from '@/store/quotationStore';

export function DeleteDialog() {
  const { 
    isDeleteDialogOpen, 
    deleteDialogItem, 
    closeDeleteDialog,
    addToast 
  } = useUIStore();
  
  const { deleteQuotation, isDeleting } = useQuotationStore();

  const handleDelete = async () => {
    if (!deleteDialogItem) return;
    
    try {
      await deleteQuotation(deleteDialogItem.id);
      addToast({
        title: 'Success',
        description: 'Quotation deleted successfully',
        type: 'success',
      });
      closeDeleteDialog();
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to delete quotation',
        type: 'error',
      });
    }
  };

  if (!isDeleteDialogOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg">
        <div className="flex flex-col space-y-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <h2 className="text-lg font-semibold">Delete Quotation</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete "{deleteDialogItem?.name}"? This action cannot be undone.
          </p>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
          <Button
            variant="outline"
            onClick={closeDeleteDialog}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}

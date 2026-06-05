/**
 * @description       : 
 * @author            : jatin.gupta@neuraflash.com
 * @group             : 
 * @last modified on  : 12-01-2025
 * @last modified by  : jatin.gupta@neuraflash.com
**/
public with sharing class ContentVersionOrderService {
    public class ImageItem {
        @AuraEnabled public Id contentDocumentId;
        @AuraEnabled public Id contentVersionId;
        @AuraEnabled public String title;
        @AuraEnabled public String fileType;
        @AuraEnabled public Integer sortOrder;
        @AuraEnabled public String downloadUrl;
    }

    public class OrderItem {
        @AuraEnabled public Id contentDocumentId;
        @AuraEnabled public Integer sortOrder;
    }

    @AuraEnabled(cacheable=true)
    public static List<ImageItem> getImages(Id recordId, String objectType) {
        System.debug('getImages called with recordId: ' + recordId + ', objectType: ' + objectType);
        if (recordId == null) {
            System.debug('getImages returning empty list - recordId is null');
            return new List<ImageItem>();
        }

        // Fetch the latest published ContentVersion joined via CDL for the given record
        // Order primarily by Sort_Order__c (on ContentVersion), fallback on CreatedDate to stabilize order.
        // Note: We'll filter by LinkedEntityId only since LinkedEntityType is not standard on ContentDocumentLink
        List<ContentDocumentLink> links = [
            SELECT Id,
                   ContentDocumentId,
                   ContentDocument.LatestPublishedVersionId,
                   ContentDocument.LatestPublishedVersion.Title,
                   ContentDocument.LatestPublishedVersion.FileType,
                   ContentDocument.LatestPublishedVersion.Sort_Order__c,
                   ContentDocument.LatestPublishedVersion.Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :recordId
              AND ContentDocumentId != null
        ];
        
        System.debug('Found ' + links.size() + ' ContentDocumentLinks');

        // Build a list of image items ordered in-memory by Sort_Order__c then CreatedDate as secondary (we don't have CreatedDate here on join for LPV, so rely on natural list order if null)
        // If strict secondary ordering is necessary, query ContentVersion records explicitly.
        List<ImageItem> result = new List<ImageItem>();

        for (ContentDocumentLink cdl : links) {
            ContentVersion lpv = cdl.ContentDocument.LatestPublishedVersion;
            ImageItem item = new ImageItem();
            item.contentDocumentId = cdl.ContentDocumentId;
            item.contentVersionId = lpv != null ? lpv.Id : null;
            item.title = lpv != null ? lpv.Title : null;
            item.fileType = lpv != null ? lpv.FileType : null;
            item.sortOrder = null;
            if (lpv != null && lpv.get('Sort_Order__c') != null) {
                Object sortOrderValue = lpv.get('Sort_Order__c');
                if (sortOrderValue instanceof Integer) {
                    item.sortOrder = (Integer)sortOrderValue;
                } else if (sortOrderValue instanceof Decimal) {
                    item.sortOrder = ((Decimal)sortOrderValue).intValue();
                } else if (sortOrderValue instanceof Double) {
                    item.sortOrder = ((Double)sortOrderValue).intValue();
                } else if (sortOrderValue instanceof String) {
                    // Try to parse string to integer
                    try {
                        item.sortOrder = Integer.valueOf((String)sortOrderValue);
                    } catch (Exception e) {
                        // If parsing fails, leave sortOrder as null
                    }
                } else {
                    // For other types, try to convert to integer
                    try {
                        item.sortOrder = Integer.valueOf(sortOrderValue.toString());
                    } catch (Exception e) {
                        // If parsing fails, leave sortOrder as null
                    }
                }
            }
            // Standard download URL for a version in LEX sites. The client can render via this or use preview components.
            if (item.contentVersionId != null) {
                // Construct proper URL for ContentVersion download
                // Using the standard Salesforce ContentVersion URL format
                item.downloadUrl = '/sfc/servlet.shepherd/version/download/' + item.contentVersionId;
            }
            result.add(item);
        }

        // Sort in-memory by (sortOrder nulls last, then title as tie-breaker)
        // Simple manual sorting since we can't use deprecated Comparator or Comparable
        sortImageItems(result);

        // Normalize sortOrder to 1..N if some are null, preserving relative order
        Integer idx = 1;
        for (ImageItem it : result) {
            if (it.sortOrder == null) {
                it.sortOrder = idx;
            }
            idx++;
        }

        System.debug('getImages returning ' + result.size() + ' items');
        return result;
    }

    // Helper method to sort ImageItems manually
    private static void sortImageItems(List<ImageItem> items) {
        // Simple bubble sort for demonstration purposes
        // In production, you'd want a more efficient algorithm
        for (Integer i = 0; i < items.size(); i++) {
            for (Integer j = i + 1; j < items.size(); j++) {
                ImageItem item1 = items[i];
                ImageItem item2 = items[j];
                
                // Compare sort order (nulls last)
                Boolean shouldSwap = false;
                if (item1.sortOrder == null && item2.sortOrder != null) {
                    shouldSwap = true;
                } else if (item1.sortOrder != null && item2.sortOrder == null) {
                    shouldSwap = false;
                } else if (item1.sortOrder != null && item2.sortOrder != null) {
                    if (item1.sortOrder > item2.sortOrder) {
                        shouldSwap = true;
                    } else if (item1.sortOrder == item2.sortOrder) {
                        // Secondary sort by title
                        String t1 = item1.title == null ? '' : item1.title;
                        String t2 = item2.title == null ? '' : item2.title;
                        if (t1.toLowerCase().compareTo(t2.toLowerCase()) > 0) {
                            shouldSwap = true;
                        }
                    }
                }
                
                if (shouldSwap) {
                    items[i] = item2;
                    items[j] = item1;
                }
            }
        }
    }

    @AuraEnabled
    public static void saveOrder(Id workOrderId, List<OrderItem> items) {
        System.debug('saveOrder called with workOrderId: ' + workOrderId);
        System.debug('saveOrder called with items count: ' + (items != null ? items.size() : 0));
        
        if (workOrderId == null || items == null || items.isEmpty()) {
            System.debug('saveOrder early return - invalid parameters');
            return;
        }

        // Map ContentDocumentId -> desired sort order (from UI)
        Map<Id, Integer> desiredOrderByDoc = new Map<Id, Integer>();
        for (OrderItem oi : items) {
            if (oi != null && oi.contentDocumentId != null) {
                desiredOrderByDoc.put(oi.contentDocumentId, oi.sortOrder);
                System.debug('Mapping contentDocumentId: ' + oi.contentDocumentId + ' to sortOrder: ' + oi.sortOrder);
            }
        }
        if (desiredOrderByDoc.isEmpty()) {
            System.debug('saveOrder early return - desiredOrderByDoc is empty');
            return;
        }

        // Query latest published versions for the ContentDocuments linked to this Work Order
        // Then update Sort_Order__c on those versions.
        // Note: Updating LatestPublishedVersion requires creating new versions if needed in some orgs.
        // Here we update current LatestPublishedVersion records directly, assuming field is editable.
        List<ContentDocumentLink> cdls = [
            SELECT ContentDocumentId,
                   ContentDocument.LatestPublishedVersionId
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :workOrderId
              AND ContentDocumentId IN :desiredOrderByDoc.keySet()
        ];
        
        System.debug('Found ' + cdls.size() + ' ContentDocumentLinks');

        Set<Id> versionIds = new Set<Id>();
        Map<Id, Id> docToVersion = new Map<Id, Id>();
        for (ContentDocumentLink cdl : cdls) {
            if (cdl.ContentDocument.LatestPublishedVersionId != null) {
                versionIds.add(cdl.ContentDocument.LatestPublishedVersionId);
                docToVersion.put(cdl.ContentDocumentId, cdl.ContentDocument.LatestPublishedVersionId);
                System.debug('Mapped ContentDocumentId: ' + cdl.ContentDocumentId + ' to VersionId: ' + cdl.ContentDocument.LatestPublishedVersionId);
            }
        }

        if (versionIds.isEmpty()) {
            System.debug('saveOrder early return - versionIds is empty');
            return;
        }

        List<ContentVersion> toUpdate = new List<ContentVersion>();
        for (Id docId : docToVersion.keySet()) {
            Id verId = docToVersion.get(docId);
            if (desiredOrderByDoc.containsKey(docId)) {
                ContentVersion cv = new ContentVersion(
                    Id = verId
                );
                cv.put('Sort_Order__c', desiredOrderByDoc.get(docId));
                toUpdate.add(cv);
                System.debug('Created ContentVersion update for Id: ' + verId + ' with Sort_Order__c: ' + desiredOrderByDoc.get(docId));
            }
        }

        System.debug('About to update ' + toUpdate.size() + ' ContentVersions');
        
        if (!toUpdate.isEmpty()) {
            try {
                update toUpdate;
                System.debug('Successfully updated ' + toUpdate.size() + ' ContentVersions');
            } catch (DmlException e) {
                // Log the error for debugging
                System.debug('Error updating sort order: ' + e.getMessage());
                System.debug('Error details: ' + e.getDmlMessage(0));
                throw e;
            }
        } else {
            System.debug('No ContentVersions to update');
        }
    }
}
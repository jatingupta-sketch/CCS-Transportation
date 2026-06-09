public with sharing class DeduplicateRecordsInvocable {

    @InvocableMethod(
        label='Get Unique Records' 
        description='Takes a collection of records (SObjects) and returns a collection with duplicate records removed.'
        category='Collection Utilities'
    )
    public static List<List<SObject>> getUniqueRecords(List<List<SObject>> inputRecordLists) {
        List<List<SObject>> resultList = new List<List<SObject>>();
        
        // Handle null or empty input safely
        if (inputRecordLists == null || inputRecordLists.isEmpty()) {
            return resultList;
        }

        // Loop through the bulkified requests from Flow
        for (List<SObject> singleRequestList : inputRecordLists) {
            if (singleRequestList == null) {
                resultList.add(new List<SObject>());
                continue;
            }
            
            // Map keys are unique, passing the record ID ensures one entry per record
            Map<Id, SObject> uniqueRecordsMap = new Map<Id, SObject>();
            
            for (SObject record : singleRequestList) {
                // If a record doesn't have an ID (like a newly constructed item), use a generic fallback key or ignore nulls
                if (record != null && record.Id != null) {
                    uniqueRecordsMap.put(record.Id, record);
                }
            }
            
            // Extract the unique records back into a list for Flow
            resultList.add(uniqueRecordsMap.values());
        }

        return resultList;
    }
}
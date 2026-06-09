@isTest
private class ConvertToPassedInTimezonesDateTimeTest {

    private static ConvertToPassedInTimezonesDateTime.Requests buildRequest(
        Date d, Integer hour, Integer minute, Integer second, String tzId
    ) {
        ConvertToPassedInTimezonesDateTime.Requests req = 
            new ConvertToPassedInTimezonesDateTime.Requests();
        req.dateValue    = d;
        req.hourValue    = hour;
        req.minuteValue  = minute;
        req.secondValue  = second;
        req.timezoneId   = tzId;
        return req;
    }

    @isTest
    static void testWithTimezone_NewYork() {
        Date testDate = Date.newInstance(2020, 7, 22);
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = new List<ConvertToPassedInTimezonesDateTime.Requests>{
            buildRequest(testDate, 0, 0, 0, 'America/New_York')
        };

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(1, results.size(), 'Should return one result');
        System.assertNotEquals(null, results[0].datetimeValue, 'DateTime should not be null');

        TimeZone tz = TimeZone.getTimeZone('America/New_York');
        DateTime naiveDt = DateTime.newInstanceGmt(2020, 7, 22, 0, 0, 0);
        Integer offsetMs = tz.getOffset(naiveDt);
        DateTime expected = naiveDt.addSeconds(-offsetMs / 1000);
        System.assertEquals(expected, results[0].datetimeValue, 'DateTime should reflect New York midnight');
    }

    @isTest
    static void testWithTimezone_CustomTime() {
        Date testDate = Date.newInstance(2023, 12, 1);
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = new List<ConvertToPassedInTimezonesDateTime.Requests>{
            buildRequest(testDate, 14, 30, 45, 'Europe/London')
        };

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(1, results.size());
        System.assertNotEquals(null, results[0].datetimeValue);

        TimeZone tz = TimeZone.getTimeZone('Europe/London');
        DateTime naiveDt = DateTime.newInstanceGmt(2023, 12, 1, 14, 30, 45);
        Integer offsetMs = tz.getOffset(naiveDt);
        DateTime expected = naiveDt.addSeconds(-offsetMs / 1000);
        System.assertEquals(expected, results[0].datetimeValue, 'DateTime should reflect London 14:30:45');
    }

    @isTest
    static void testWithoutTimezone_FallsBackToOrgTimezone() {
        Date testDate = Date.newInstance(2020, 7, 22);
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = new List<ConvertToPassedInTimezonesDateTime.Requests>{
            buildRequest(testDate, 0, 0, 0, null)
        };

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(1, results.size());
        System.assertNotEquals(null, results[0].datetimeValue);

        DateTime expected = DateTime.newInstance(2020, 7, 22, 0, 0, 0);
        System.assertEquals(expected, results[0].datetimeValue, 'Should use org timezone when tzId is null');
    }

    @isTest
    static void testWithBlankTimezone_FallsBackToOrgTimezone() {
        Date testDate = Date.newInstance(2021, 3, 15);
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = new List<ConvertToPassedInTimezonesDateTime.Requests>{
            buildRequest(testDate, 9, 0, 0, '')
        };

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(1, results.size());
        DateTime expected = DateTime.newInstance(2021, 3, 15, 9, 0, 0);
        System.assertEquals(expected, results[0].datetimeValue, 'Should use org timezone when tzId is blank');
    }

    @isTest
    static void testNullTimeValues_DefaultToZero() {
        Date testDate = Date.newInstance(2022, 6, 10);
        ConvertToPassedInTimezonesDateTime.Requests req = 
            new ConvertToPassedInTimezonesDateTime.Requests();
        req.dateValue   = testDate;
        req.hourValue   = null;
        req.minuteValue = null;
        req.secondValue = null;
        req.timezoneId  = 'America/Chicago';

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(
                new List<ConvertToPassedInTimezonesDateTime.Requests>{ req }
            );
        Test.stopTest();

        System.assertEquals(1, results.size());
        System.assertNotEquals(null, results[0].datetimeValue, 'Should handle null time inputs and default to 0');
    }

    @isTest
    static void testBulkification() {
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = 
            new List<ConvertToPassedInTimezonesDateTime.Requests>();

        for (Integer i = 1; i <= 200; i++) {
            requests.add(buildRequest(Date.newInstance(2024, 1, i <= 28 ? i : 28), i, 0, 0, 'America/Los_Angeles'));
        }

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(200, results.size(), 'Should process 200 requests');
        for (ConvertToPassedInTimezonesDateTime.Results r : results) {
            System.assertNotEquals(null, r.datetimeValue, 'Each result should have a non-null DateTime');
        }
    }

    @isTest
    static void testDSTTransition() {
        Date testDate = Date.newInstance(2024, 3, 10);
        List<ConvertToPassedInTimezonesDateTime.Requests> requests = new List<ConvertToPassedInTimezonesDateTime.Requests>{
            buildRequest(testDate, 3, 0, 0, 'America/New_York')
        };

        Test.startTest();
        List<ConvertToPassedInTimezonesDateTime.Results> results = 
            ConvertToPassedInTimezonesDateTime.convertDateToDatetime(requests);
        Test.stopTest();

        System.assertEquals(1, results.size());
        System.assertNotEquals(null, results[0].datetimeValue, 'Should handle DST transition date');
    }
}
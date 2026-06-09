public with sharing class ConvertToPassedInTimezonesDateTime {

    public class Requests {
        @InvocableVariable(label='Date Value')
        public Date dateValue;
        @InvocableVariable(label='Hour Value (Default = 0)')
        public Integer hourValue;
        @InvocableVariable(label='Minute Value (Default = 0)')
        public Integer minuteValue;
        @InvocableVariable(label='Second Value (Default = 0)')
        public Integer secondValue;
        @InvocableVariable(label='Timezone ID (e.g. America/New_York) — defaults to org timezone if blank')
        public String timezoneId;
    }

    public class Results {
        @InvocableVariable
        public DateTime datetimeValue;
    }

    @InvocableMethod
    public static List<Results> convertDateToDatetime(List<Requests> requestList) {
        List<Results> responseWrapper = new List<Results>();

        for (Requests req : requestList) {
            Results response = new Results();

            Date dateValue = req.dateValue;
            Integer hourValue   = req.hourValue   != null ? req.hourValue   : 0;
            Integer minuteValue = req.minuteValue != null ? req.minuteValue : 0;
            Integer secondValue = req.secondValue != null ? req.secondValue : 0;

            Integer d = dateValue.day();
            Integer m = dateValue.month();
            Integer y = dateValue.year();

            if (String.isNotBlank(req.timezoneId)) {
                DateTime naiveDt = DateTime.newInstanceGmt(y, m, d, hourValue, minuteValue, secondValue);
                TimeZone tz = TimeZone.getTimeZone(req.timezoneId);
                Integer offsetMs = tz.getOffset(naiveDt);
                response.datetimeValue = naiveDt.addSeconds(-offsetMs / 1000);
            } else {
                response.datetimeValue = DateTime.newInstance(y, m, d, hourValue, minuteValue, secondValue);
            }

            responseWrapper.add(response);
        }

        return responseWrapper;
    }
}
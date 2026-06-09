/**
 * @description Stateless utility helpers for the Wheels of Hope ride flow:
 *              date/time/id parsing, picklist join/split, time formatting.
 *              Extracted from RideRequestService to keep that class under
 *              the PMD cognitive-complexity threshold.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public with sharing class RideRequestUtils {

    /**
     * @description Joins a list of strings with a semicolon for multi-select picklist storage.
     * @param values  List of picklist values.
     * @return        Semicolon-delimited string, or null if the list is empty.
     */
    public static String joinValues(List<String> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        return String.join(values, ';');
    }

    /**
     * @description Splits a semicolon-delimited picklist string back into a list.
     * @param csv  Raw field value from the database.
     * @return     List of individual values, or an empty list if blank.
     */
    public static List<String> splitValues(String csv) {
        if (String.isBlank(csv)) {
            return new List<String>();
        }
        return csv.split(';');
    }

    /**
     * @description Formats a Time value as an HH:mm string for the LWC time picker.
     * @param t  Salesforce Time value.
     * @return   Zero-padded HH:mm string, or null if t is null.
     */
    public static String timeAsHHmm(Time t) {
        if (t == null) {
            return null;
        }
        return String.valueOf(t.hour()).leftPad(2, '0')
             + ':' + String.valueOf(t.minute()).leftPad(2, '0');
    }

    /**
     * @description Parses an HH:mm string into a Salesforce Time value.
     * @param val  String or object representation of a time (e.g. '14:30').
     * @return     Parsed Time, or null if blank or unparseable.
     */
    public static Time parseTime(Object val) {
        if (val == null) {
            return null;
        }
        String hhmm = String.valueOf(val);
        if (String.isBlank(hhmm) || !hhmm.contains(':')) {
            return null;
        }
        try {
            List<String> parts = hhmm.split(':');
            return Time.newInstance(Integer.valueOf(parts[0]), Integer.valueOf(parts[1]), 0, 0);
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * @description Parses a date string (yyyy-MM-dd) or Date object into a Salesforce Date.
     * @param val  String or Date object to parse.
     * @return     Parsed Date, or null if blank or unparseable.
     */
    public static Date parseDate(Object val) {
        if (val == null) {
            return null;
        }
        if (val instanceof Date) {
            return (Date) val;
        }
        String s = String.valueOf(val);
        if (String.isBlank(s)) {
            return null;
        }
        try {
            return Date.valueOf(s);
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * @description Safely casts a string or Id object to a Salesforce Id.
     * @param val  String or Id value to cast.
     * @return     Cast Id, or null if blank or invalid.
     */
    public static Id parseId(Object val) {
        if (val == null) {
            return null;
        }
        if (val instanceof Id) {
            return (Id) val;
        }
        String s = String.valueOf(val);
        if (String.isBlank(s)) {
            return null;
        }
        try {
            return (Id) s;
        } catch (Exception e) {
            return null;
        }
    }
}
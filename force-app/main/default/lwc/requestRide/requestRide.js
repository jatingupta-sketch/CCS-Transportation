import { LightningElement, api, wire } from 'lwc';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import USER_ID from '@salesforce/user/Id';

import USER_CONTACT_ID from '@salesforce/schema/User.ContactId';
import USER_ACCOUNT_ID from '@salesforce/schema/User.Contact.AccountId';

/* ── Apex ── */
import getInitialData from '@salesforce/apex/RideRequestController.getInitialData';
import createRides from '@salesforce/apex/RideRequestController.createRides';
import getRideForDuplicate from '@salesforce/apex/RideRequestController.getRideForDuplicate';

/* ─────────────────────────────────────────────
   CUSTOM LABELS — UI
   ───────────────────────────────────────────── */
import ride_RequestARide from '@salesforce/label/c.ride_RequestARide';
import ride_AddAnotherRide from '@salesforce/label/c.ride_AddAnotherRide';
import ride_ConfirmRideRequest from '@salesforce/label/c.ride_ConfirmRideRequest';
import ride_ConfirmingRides from '@salesforce/label/c.ride_ConfirmingRides';
import ride_RidesCreatedSuccess from '@salesforce/label/c.ride_RidesCreatedSuccess';
import ride_ValidationErrors from '@salesforce/label/c.ride_ValidationErrors';
import ride_DeleteRide from '@salesforce/label/c.ride_DeleteRide';
import ride_Yes from '@salesforce/label/c.ride_Yes';
import ride_No from '@salesforce/label/c.ride_No';
import ride_RidePrefix from '@salesforce/label/c.ride_RidePrefix';
import ride_ClearAll from '@salesforce/label/c.ride_ClearAll';
import ride_SearchPlaceholder from '@salesforce/label/c.ride_SearchPlaceholder';
import ride_NoMatches from '@salesforce/label/c.ride_NoMatches';
import ride_SelectPlaceholder from '@salesforce/label/c.ride_SelectPlaceholder';
import ride_ThisIsRoundTrip from '@salesforce/label/c.ride_ThisIsRoundTrip';
import ride_PickupLocation from '@salesforce/label/c.ride_PickupLocation';
import ride_Destination from '@salesforce/label/c.ride_Destination';
import ride_CantFindAddress from '@salesforce/label/c.ride_CantFindAddress';
import ride_ContactUs from '@salesforce/label/c.ride_ContactUs';
import ride_ContactUsRegister from '@salesforce/label/c.ride_ContactUsRegister';
import ride_SelectDay from '@salesforce/label/c.ride_SelectDay';
import ride_Date from '@salesforce/label/c.ride_Date';
import ride_SelectTime from '@salesforce/label/c.ride_SelectTime';
import ride_AppointmentStart from '@salesforce/label/c.ride_AppointmentStart';
import ride_ApproximateEnd from '@salesforce/label/c.ride_ApproximateEnd';
import ride_PickupOptions from '@salesforce/label/c.ride_PickupOptions';
import ride_PersonalItems from '@salesforce/label/c.ride_PersonalItems';
import ride_Passengers from '@salesforce/label/c.ride_Passengers';
import ride_EscortMessage from '@salesforce/label/c.ride_EscortMessage';
import ride_ToCompleteRequest from '@salesforce/label/c.ride_ToCompleteRequest';
import ride_Myself from '@salesforce/label/c.ride_Myself';
import ride_BookingPurposes from '@salesforce/label/c.ride_BookingPurposes';
import ride_ShiftToSelect from '@salesforce/label/c.ride_ShiftToSelect';
import ride_SelectionPlaceholder from '@salesforce/label/c.ride_SelectionPlaceholder';
import ride_ClearAllRequests from '@salesforce/label/c.ride_ClearAllRequests';
import ride_ConfirmTitle from '@salesforce/label/c.ride_ConfirmTitle';
import ride_MakeChanges from '@salesforce/label/c.ride_MakeChanges';
import ride_Confirm from '@salesforce/label/c.ride_Confirm';
import ride_Saving from '@salesforce/label/c.ride_Saving';
import ride_AppointmentTime from '@salesforce/label/c.ride_AppointmentTime';
import ride_StartTime from '@salesforce/label/c.ride_StartTime';
import ride_EndTime from '@salesforce/label/c.ride_EndTime';
import ride_OneWayBadge from '@salesforce/label/c.ride_OneWayBadge';
import ride_RoundTripBadge from '@salesforce/label/c.ride_RoundTripBadge';
import ride_RideCreatedToast from '@salesforce/label/c.ride_RideCreatedToast';

/* ─────────────────────────────────────────────
   CUSTOM LABELS — Apex error labels
   ───────────────────────────────────────────── */
import RIDE_ERR_VALIDATION from '@salesforce/label/c.ride_Err_Validation';
import RIDE_ERR_GENERIC from '@salesforce/label/c.ride_Err_Generic';

/* ─────────────────────────────────────────────
   CUSTOM LABELS — Toast titles (NEW)
   ───────────────────────────────────────────── */
import ride_Toast_Success from '@salesforce/label/c.ride_Toast_Success';
import ride_Toast_Error from '@salesforce/label/c.ride_Toast_Error';
import ride_Toast_Warning from '@salesforce/label/c.ride_Toast_Warning';

/* ─────────────────────────────────────────────
   CUSTOM LABELS — Toast messages (NEW)
   ───────────────────────────────────────────── */
import ride_Toast_RidesCreatedMulti from '@salesforce/label/c.ride_Toast_RidesCreatedMulti';
import ride_Toast_RidePrefix from '@salesforce/label/c.ride_Toast_RidePrefix';
import ride_Toast_SaveFailed from '@salesforce/label/c.ride_Toast_SaveFailed';

/* ─────────────────────────────────────────────
   CUSTOM LABELS — Validation errors (NEW)
   ───────────────────────────────────────────── */
import ride_Val_PickupRequired from '@salesforce/label/c.ride_Val_PickupRequired';
import ride_Val_DestinationRequired from '@salesforce/label/c.ride_Val_DestinationRequired';
import ride_Val_DifferentLocations from '@salesforce/label/c.ride_Val_DifferentLocations';
import ride_Val_DateRequired from '@salesforce/label/c.ride_Val_DateRequired';
import ride_Val_DateMin3Days from '@salesforce/label/c.ride_Val_DateMin3Days';
import ride_Val_StartTimeRequired from '@salesforce/label/c.ride_Val_StartTimeRequired';
import ride_Val_EndTimeRequired from '@salesforce/label/c.ride_Val_EndTimeRequired';
import ride_Val_TimesEqual from '@salesforce/label/c.ride_Val_TimesEqual';
import ride_Val_EndAfterStart from '@salesforce/label/c.ride_Val_EndAfterStart';
import ride_Val_TimeRequired from '@salesforce/label/c.ride_Val_TimeRequired';
import ride_LoadingLocations from '@salesforce/label/c.ride_LoadingLocations';
import ride_Status_Complete from '@salesforce/label/c.ride_Status_Complete';
import ride_Status_HasErrors from '@salesforce/label/c.ride_Status_HasErrors';
import ride_Status_Incomplete from '@salesforce/label/c.ride_Status_Incomplete';
import ride_DuplicateAbove from '@salesforce/label/c.ride_DuplicateRide';


/* ─────────────────────────────────────────────
   STATIC TIME OPTIONS (UI only — backend ignores)
   ───────────────────────────────────────────── */
const STATIC_TIMES = [
    { value: '08:00', label: '8:00 AM' },
    { value: '09:00', label: '9:00 AM' },
    { value: '10:00', label: '10:00 AM' },
    { value: '11:00', label: '11:00 AM' },
    { value: '12:00', label: '12:00 PM' },
    { value: '13:00', label: '1:00 PM' },
    { value: '14:00', label: '2:00 PM' },
    { value: '15:00', label: '3:00 PM' },
    { value: '16:00', label: '4:00 PM' },
    { value: '17:00', label: '5:00 PM' },
    { value: '18:00', label: '6:00 PM' }
];

/* ─────────────────────────────────────────────
   FORMAT UTILITY — replaces {0}, {1}, etc. in label strings
   ───────────────────────────────────────────── */
const format = (template, ...args) =>
    template.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? args[i] : m));

/* ─────────────────────────────────────────────
   CARD FACTORY
   ───────────────────────────────────────────── */
let nextCardId = 1;
const createBlankCard = (accountId = null) => ({
    id: `card_${nextCardId++}`,
    accountId,
    isExpanded: true,
    isRoundTrip: false,
    pickupLocationId: '',
    pickupLocationLabel: '',
    pickupIsHome: false,
    destinationLocationId: '',
    destinationLocationLabel: '',
    destinationIsHome: false,
    rideDate: '',
    appointmentStartTime: '',
    approximateEndTime: '',
    personalItems: [],
    bookingPurposes: [],
    validationErrors: {}
});

export default class RequestRide extends NavigationMixin(LightningElement) {

    @api recordId;

    /* ── State ── */
    cards = [];
    isSaving = false;
    showConfirmModal = false;
    isLoadingInitial = true;
    duplicateFromId = null;
    isLoadingDuplicate = false;


    /* ── Salesforce-driven data ── */
    locationOptions = [];
    personalItemOptions = [];
    bookingPurposeOptions = [];

    /* ── Portal user's resolved Account Id ── */
    _resolvedAccountId = null;

    /* ── Labels ── */
    labels = {
        // UI labels
        requestARide: ride_RequestARide,
        addAnotherRide: ride_AddAnotherRide,
        confirmRideRequest: ride_ConfirmRideRequest,
        confirmingRides: ride_ConfirmingRides,
        ridesCreatedSuccess: ride_RidesCreatedSuccess,
        validationErrors: ride_ValidationErrors,
        deleteRide: ride_DeleteRide,
        yes: ride_Yes,
        no: ride_No,
        ridePrefix: ride_RidePrefix,
        clearAll: ride_ClearAll,
        clearAllRequests: ride_ClearAllRequests,
        searchPlaceholder: ride_SearchPlaceholder,
        noMatches: ride_NoMatches,
        selectPlaceholder: ride_SelectPlaceholder,
        thisIsRoundTrip: ride_ThisIsRoundTrip,
        pickupLocation: ride_PickupLocation,
        destination: ride_Destination,
        cantFindAddress: ride_CantFindAddress,
        contactUs: ride_ContactUs,
        contactUsRegister: ride_ContactUsRegister,
        selectDay: ride_SelectDay,
        date: ride_Date,
        selectTime: ride_SelectTime,
        appointmentStart: ride_AppointmentStart,
        approximateEnd: ride_ApproximateEnd,
        pickupOptions: ride_PickupOptions,
        personalItems: ride_PersonalItems,
        passengers: ride_Passengers,
        escortMessage: ride_EscortMessage,
        toCompleteRequest: ride_ToCompleteRequest,
        myself: ride_Myself,
        bookingPurposes: ride_BookingPurposes,
        shiftToSelect: ride_ShiftToSelect,
        selectionPlaceholder: ride_SelectionPlaceholder,
        confirmTitle: ride_ConfirmTitle,
        makeChanges: ride_MakeChanges,
        confirm: ride_Confirm,
        saving: ride_Saving,
        appointmentTime: ride_AppointmentTime,
        startTime: ride_StartTime,
        endTime: ride_EndTime,
        oneWayBadge: ride_OneWayBadge,
        roundTripBadge: ride_RoundTripBadge,
        rideCreatedToast: ride_RideCreatedToast,

        statusComplete: ride_Status_Complete,
        statusHasErrors: ride_Status_HasErrors,
        statusIncomplete: ride_Status_Incomplete,


        // Apex error labels
        errValidation: RIDE_ERR_VALIDATION,
        errGeneric: RIDE_ERR_GENERIC,

        // Toast titles
        toastSuccess: ride_Toast_Success,
        toastError: ride_Toast_Error,
        toastWarning: ride_Toast_Warning,

        // Toast messages
        toastRidesCreatedMulti: ride_Toast_RidesCreatedMulti,
        toastRidePrefix: ride_Toast_RidePrefix,
        toastSaveFailed: ride_Toast_SaveFailed,

        // Validation
        valPickupRequired: ride_Val_PickupRequired,
        valDestinationRequired: ride_Val_DestinationRequired,
        valDifferentLocations: ride_Val_DifferentLocations,
        valDateRequired: ride_Val_DateRequired,
        valDateMin3Days: ride_Val_DateMin3Days,
        valStartTimeRequired: ride_Val_StartTimeRequired,
        valEndTimeRequired: ride_Val_EndTimeRequired,
        valTimesEqual: ride_Val_TimesEqual,
        valEndAfterStart: ride_Val_EndAfterStart,
        valTimeRequired: ride_Val_TimeRequired,
        loadingLocations: ride_LoadingLocations,
        duplicateAbove: ride_DuplicateAbove
    };

    /* ─────────────────────────────────────────────
       Page Reference (portal recordId fallback)
       ───────────────────────────────────────────── */
    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        if (!this.recordId && pageRef?.state?.recordId) {
            this.recordId = pageRef.state.recordId;
        }

        if (pageRef?.state?.duplicateFrom) {
            this.duplicateFromId = pageRef.state.duplicateFrom;
            this._loadDuplicate();
        }

    }
    async _loadDuplicate() {
    if (!this.duplicateFromId) return;

    this.isLoadingDuplicate = true;

    try {
        const r = await getRideForDuplicate({
            workOrderId: this.duplicateFromId
        });

        if (r) {
            const newCard = createBlankCard(this.accountId);

            newCard.isRoundTrip           = !!r.isRoundTrip;
            newCard.pickupLocationId      = r.pickupId || '';
            newCard.destinationLocationId = r.destinationId || '';
            newCard.appointmentStartTime  = r.appointmentStartTime || '';
            newCard.approximateEndTime    = r.approximateEndTime || '';
            newCard.bookingPurposes       = r.bookingPurposes || [];
            newCard.personalItems         = r.mobilityAids || [];
            newCard.rideDate              = '';

            this.cards = [newCard];
        }

    } catch (err) {
        this._showToast(
            this.labels.toastError,
            this.labels.errGeneric,
            'error'
        );
    } finally {
        this.isLoadingDuplicate = false;
    }
}

    /* ─────────────────────────────────────────────
       Fetch logged-in User's Contact + Account Id
       (used in portal mode where recordId is null)
       ───────────────────────────────────────────── */
    @wire(getRecord, {
        recordId: USER_ID,
        fields: [USER_CONTACT_ID, USER_ACCOUNT_ID]
    })
    wiredUser({ data, error }) {
        if (data) {
            const accountId = getFieldValue(data, USER_ACCOUNT_ID);
            this._resolvedAccountId = accountId;

            // Seed existing cards with resolved accountId
            if (accountId) {
                this.cards = this.cards.map(c => ({
                    ...c,
                    accountId: c.accountId || accountId
                }));
            }
        } else if (error) {
            // eslint-disable-next-line no-console
            console.error('getRecord(User) error:', error);
        }
    }

    /* ─────────────────────────────────────────────
       Apex wire — loads Locations + Picklists once
       ───────────────────────────────────────────── */
    @wire(getInitialData, { accountId: '$accountId' })
    wiredInitial({ data, error }) {
        if (data) {

            this.locationOptions = (data.locations || []).map(l => ({
                value: l.id,
                label: l.name,
                isHome: l.isHome === true,
                type: l.type
            }));

            this.bookingPurposeOptions = (data.bookingPurposes || []).map(v => ({
                value: v, label: v
            }));

            this.personalItemOptions = (data.mobilityAids || []).map(v => ({
                value: v, label: v
            }));

            this.isLoadingInitial = false;

            if (!this.cards.length) {
                this.cards = [createBlankCard(this.accountId || null)];
            }
        } else if (error) {
            this.isLoadingInitial = false;
            this._showToast(this.labels.toastError, this.labels.errGeneric, 'error');
            // eslint-disable-next-line no-console
            console.error('getInitialData error:', error);
        }
    }

    /* ─────────────────────────────────────────────
       LIFECYCLE
       ───────────────────────────────────────────── */
    connectedCallback() {
        // Defensive init — if Apex is delayed, still show one card placeholder
        if (!this.cards.length) {
            this.cards = [createBlankCard(this.recordId || null)];
        }
    }

    /* ─────────────────────────────────────────────
       MODE HELPERS
       ───────────────────────────────────────────── */
    get isInternalMode() { return !!this.recordId; }
    get isPortalMode() { return !this.recordId; }

    get accountId() {
        // Internal mode → recordId is the Account Id
        // Portal mode → resolved via getRecord wire
        return this.recordId || this._resolvedAccountId || null;
    }

    /* ── UI getters ── */
    get timeOptions() { return STATIC_TIMES; }

    get showDeleteButtons() { return this.cards.length > 1; }
    //get notSaving() { return !this.isSaving; }

    get showClearAll() {
        if (this.cards.length > 1) return true;
        const c = this.cards[0];
        if (!c) return false;
        return !!(
            c.pickupLocationId ||
            c.destinationLocationId ||
            c.rideDate ||
            c.appointmentStartTime ||
            c.approximateEndTime ||
            c.personalItems?.length ||
            c.bookingPurposes?.length
        );
    }

    /* ─────────────────────────────────────────────
       CARD MANAGEMENT
       ───────────────────────────────────────────── */
    handleCardToggle(event) {
        const targetId = event.detail.cardId;
        this.cards = this.cards.map(c => ({
            ...c,
            isExpanded: c.id === targetId ? !c.isExpanded : false
        }));
    }

    handleFieldChange(event) {
        const { cardId, updates } = event.detail;
        this.cards = this.cards.map(card =>
            card.id === cardId ? { ...card, ...updates } : card
        );
    }

    handleAddCard() {
        const collapsed = this.cards.map(c => ({ ...c, isExpanded: false }));
        const newCard = createBlankCard(this.accountId);
        this.cards = [...collapsed, newCard];

        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            const scroll = this.template.querySelector('.cards-scroll-area');
            if (scroll) scroll.scrollTop = scroll.scrollHeight;
        }, 100);
    }

    handleDeleteCard(event) {
        const { cardId } = event.detail;

        const deletedIndex = this.cards.findIndex(c => c.id === cardId);
        let updatedCards = this.cards.filter(c => c.id !== cardId);

        if (updatedCards.length === 0) {
            this.cards = [createBlankCard(this.accountId)];
            return;
        }

        const expandIndex =
            deletedIndex >= updatedCards.length
                ? updatedCards.length - 1
                : deletedIndex;

        this.cards = updatedCards.map((c, i) => ({
            ...c,
            isExpanded: i === expandIndex
        }));
    }

    handleDuplicateAbove() {
        if (!this.cards.length) return;

        const lastCard = this.cards[this.cards.length - 1];
        const duplicated = {
            ...JSON.parse(JSON.stringify(lastCard)),
            id: `card_${Date.now()}`,
            accountId: this.accountId || lastCard.accountId || null,
            isExpanded: true,
            validationErrors: {}
        };

        const updated = this.cards.map(c => ({ ...c, isExpanded: false }));
        this.cards = [...updated, duplicated];
    }

    handleClearAll() {
        this.cards = [createBlankCard(this.accountId)];
    }

    /* ─────────────────────────────────────────────
       CONFIRM FLOW
       ───────────────────────────────────────────── */
    handleConfirm() {
        const validatedCards = this.cards.map(c => ({
            ...c,
            validationErrors: this._validateCard(c)
        }));
        this.cards = validatedCards;

        const hasErrors = validatedCards.some(
            c => Object.keys(c.validationErrors).length > 0
        );

        if (hasErrors) {
            const firstErrorIdx = validatedCards.findIndex(
                c => Object.keys(c.validationErrors).length > 0
            );

            this.cards = this.cards.map((c, idx) => ({
                ...c,
                isExpanded: idx === firstErrorIdx
            }));

            const errors = validatedCards[firstErrorIdx].validationErrors;
            const firstErrorMessage = Object.values(errors)[0];

            this._showToast(
                this.labels.toastError,
                format(this.labels.toastRidePrefix, firstErrorIdx + 1, firstErrorMessage),
                'error'
            );
            return;
        }

        this.showConfirmModal = true;
    }

    handleCloseConfirm() {
        this.showConfirmModal = false;
    }

    async handleConfirmFinal() {
        try {
            this.isSaving = true;

            const payload = this.cards.map(c => ({
                isRoundTrip: !!c.isRoundTrip,
                pickupId: c.pickupLocationId ? String(c.pickupLocationId) : null,
                destinationId: c.destinationLocationId ? String(c.destinationLocationId) : null,
                rideDate: c.rideDate ? String(c.rideDate) : null,
                appointmentStartTime: c.appointmentStartTime || null,
                approximateEndTime: c.approximateEndTime || null,
                bookingPurposes: Array.isArray(c.bookingPurposes) ? [...c.bookingPurposes] : [],
                mobilityAids: Array.isArray(c.personalItems) ? [...c.personalItems] : []
            }));

            // 🔥 Deep clone to strip LWC reactive proxies, then stringify for Apex
            const cleanPayload = JSON.parse(JSON.stringify(payload));
            const ridesJson = JSON.stringify(cleanPayload);

            const createdParentIds = await createRides({
                ridesJson: ridesJson,
                accountIdOverride: this.accountId
            });

            this.isSaving = false;
            this.showConfirmModal = false;

            this._showToast(
                this.labels.toastSuccess,
                createdParentIds.length === 1
                    ? this.labels.rideCreatedToast
                    : format(this.labels.toastRidesCreatedMulti, createdParentIds.length),
                'success'
            );

            this._afterSaveNavigation(createdParentIds);

            this.cards = [createBlankCard(this.accountId)];

        } catch (error) {
            this.isSaving = false;
            const msg =
                error?.body?.message ||
                this.labels.errGeneric ||
                this.labels.toastSaveFailed;

            this._showToast(this.labels.toastError, msg, 'error');
            // eslint-disable-next-line no-console
            console.error('createRides error:', error);
        }
    }

    /* ─────────────────────────────────────────────
       AFTER-SAVE NAVIGATION
       ───────────────────────────────────────────── */
    _afterSaveNavigation(createdParentIds) {
        const internal = !!this.recordId;

        if (internal) {
            // Quick Action — Salesforce auto-closes modal and refreshes record
            return;
        }

        if (createdParentIds.length === 1) {
            // Portal → Ride Detail page
            this[NavigationMixin.Navigate]({
                type: 'comm__namedPage',
                attributes: { name: 'Upcoming_Rides__c' },
                state: { recordId: createdParentIds[0] }
            });
        } else {
            // Portal → Upcoming Rides page
            this[NavigationMixin.Navigate]({
                type: 'comm__namedPage',
                attributes: { name: 'Upcoming_Rides__c' }
            });
        }
    }

    /* ─────────────────────────────────────────────
       VALIDATION (mirror of Apex rules)
       ───────────────────────────────────────────── */
    _validateCard(card) {
        const errors = {};

        if (!card.pickupLocationId) {
            errors.pickupLocation = this.labels.valPickupRequired;
        }

        if (!card.destinationLocationId) {
            errors.destinationLocation = this.labels.valDestinationRequired;
        }

        if (
            card.pickupLocationId &&
            card.destinationLocationId &&
            card.pickupLocationId === card.destinationLocationId
        ) {
            errors.destinationLocation = this.labels.valDifferentLocations;
        } else {
            // 🆕 One-way: validate time based on direction
            const pickupIsHome = card.pickupIsHome === true;
            const destinationIsHome = card.destinationIsHome === true;

            if (pickupIsHome && !destinationIsHome) {
                // Home → Hospital ⇒ Start Time required
                if (!card.appointmentStartTime) {
                    errors.appointmentStartTime = this.labels.valStartTimeRequired;
                }
            } else if (!pickupIsHome && destinationIsHome) {
                // Hospital → Home ⇒ End Time required
                if (!card.approximateEndTime) {
                    errors.approximateEndTime = this.labels.valEndTimeRequired;
                }
            } else {
                // Fallback — any time
                const hasTime = card.appointmentStartTime || card.approximateEndTime;
                if (!hasTime) errors.time = this.labels.valTimeRequired;
            }
        }

        if (!card.rideDate) {
            errors.rideDate = this.labels.valDateRequired;
        }

        if (card.rideDate) {
            const rideDate = new Date(card.rideDate);
            const minDate = new Date();
            minDate.setDate(minDate.getDate() + 3);
            if (rideDate < minDate) {
                errors.rideDate = this.labels.valDateMin3Days;
            }
        }

        if (card.isRoundTrip) {
            if (!card.appointmentStartTime) {
                errors.appointmentStartTime = this.labels.valStartTimeRequired;
            }
            if (!card.approximateEndTime) {
                errors.approximateEndTime = this.labels.valEndTimeRequired;
            }

            if (
                card.appointmentStartTime &&
                card.approximateEndTime &&
                card.appointmentStartTime === card.approximateEndTime
            ) {
                errors.timeOrder = this.labels.valTimesEqual;
            }

            if (
                card.appointmentStartTime &&
                card.approximateEndTime &&
                card.appointmentStartTime > card.approximateEndTime
            ) {
                errors.timeOrder = this.labels.valEndAfterStart;
            }
        } else {
            const hasTime = card.appointmentStartTime || card.approximateEndTime;
            if (!hasTime) {
                errors.time = this.labels.valTimeRequired;
            }
        }

        return errors;
    }

    /* ─────────────────────────────────────────────
       UTIL
       ───────────────────────────────────────────── */
    _showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
import { LightningElement, api, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

/* ── Custom Label imports ── */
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

/* ── Mock data ── */
const MOCK_LOCATIONS = [
    { value: 'loc_home', label: '8888 Street Address, RD, City Name, Province, M8M 8M8 (Home)', isHome: true },
    { value: 'loc_hospital', label: 'Hospital General – Downtown', isHome: false },
    { value: 'loc_clinic', label: 'Clinic and Center Name – City', isHome: false },
    { value: 'loc_cancer', label: 'Cancer Centre – West Campus', isHome: false },
    { value: 'loc_imaging', label: 'Medical Imaging Centre', isHome: false }
];

const MOCK_TIMES = [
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

const MOCK_PERSONAL_ITEMS = [
    { value: 'walker', label: 'Walker (Folding)' },
    { value: 'wheelchair', label: 'Wheelchair' },
    { value: 'cane', label: 'Cane' },
    { value: 'oxygen', label: 'Oxygen Tank' },
    { value: 'none', label: 'None' }
];

const MOCK_BOOKING_PURPOSES = [
    { value: 'bcg', label: 'BCG Treatment' },
    { value: 'biopsy', label: 'Biopsy' },
    { value: 'bloodwork', label: 'Blood Work' },
    { value: 'bone', label: 'Bone Density' },
    { value: 'chemo', label: 'Chemotherapy' },
    { value: 'consultation', label: 'Consultation' },
    { value: 'ctscan', label: 'CT Scan' },
    { value: 'mammogram', label: 'Mammogram' },
    { value: 'mri', label: 'MRI Scan' },
    { value: 'radiation', label: 'Radiation' },
    { value: 'xray', label: 'X-Ray' }
];

let nextCardId = 1;
const createBlankCard = (accountId = null) => ({
    id: `card_${nextCardId++}`,
    accountId: accountId,         // 🚀 NEW — auto-linked to Account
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

export default class RequestRide extends LightningElement {

    /* ── Salesforce auto-populates this when used as Quick Action ── */
    @api recordId;

    cards = [];
    isSaving = false;
    showConfirmModal = false;

    labels = {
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
        rideCreatedToast: ride_RideCreatedToast
    };

    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        // Portal mode might pass recordId via URL state
        if (!this.recordId && pageRef?.state?.recordId) {
            this.recordId = pageRef.state.recordId;
        }
    }

    // connectedCallback() {
    //     // 🚀 Auto-fill Account context on first card
    //     this.cards = [createBlankCard(this.recordId || null)];
    // }
    connectedCallback() {
        console.log('🚀 Request Ride opened');
        console.log('📦 recordId from Salesforce:', this.recordId);

        this.cards = [createBlankCard(this.recordId || null)];
    }

    /* ── Mode helpers ── */
    get isInternalMode() { return !!this.recordId; }
    get isPortalMode() { return !this.recordId; }

    /* ── Computed ── */
    get locationOptions() { return MOCK_LOCATIONS; }
    get timeOptions() { return MOCK_TIMES; }
    get personalItemOptions() { return MOCK_PERSONAL_ITEMS; }
    get bookingPurposeOptions() { return MOCK_BOOKING_PURPOSES; }

    get showDeleteButtons() { return this.cards.length > 1; }
    get notSaving() { return !this.isSaving; }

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

    /* ── Card management ── */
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
        const newCard = createBlankCard(this.recordId || null);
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
            this.cards = [createBlankCard(this.recordId || null)];
            return;
        }

        let expandIndex;
        if (deletedIndex >= updatedCards.length) {
            expandIndex = updatedCards.length - 1;
        } else {
            expandIndex = deletedIndex;
        }

        this.cards = updatedCards.map((c, i) => ({
            ...c,
            isExpanded: i === expandIndex
        }));
    }

    handleDuplicateAbove() {
        if (!this.cards.length) return;

        const lastCard = this.cards[this.cards.length - 1];
        const duplicated = {
            ...lastCard,
            id: `card_${Date.now()}`,
            accountId: this.recordId || lastCard.accountId || null,
            isExpanded: true
        };

        const updated = this.cards.map(c => ({ ...c, isExpanded: false }));
        this.cards = [...updated, duplicated];
    }

    handleClearAll() {
        this.cards = [createBlankCard(this.recordId || null)];
    }

    /* ── Confirm flow ── */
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
                'Validation Error',
                `Ride ${firstErrorIdx + 1}: ${firstErrorMessage}`,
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

            // 🚧 Apex placeholder — payload structure ready
            const payload = {
                contextRecordId: this.recordId || null,
                rides: this.cards.map(c => ({
                    accountId: c.accountId || null,
                    isRoundTrip: c.isRoundTrip,
                    pickupLocationId: c.pickupLocationId,
                    destinationLocationId: c.destinationLocationId,
                    rideDate: c.rideDate,
                    appointmentStartTime: c.appointmentStartTime,
                    approximateEndTime: c.approximateEndTime,
                    personalItems: c.personalItems,
                    bookingPurposes: c.bookingPurposes
                }))
            };

            console.log('[RequestRide] Ready Apex payload:', JSON.stringify(payload));

            // 🚧 Simulate Apex call
            await new Promise(r => setTimeout(r, 1200));

            // Future:
            // await createRides(payload);

            this.isSaving = false;
            this.showConfirmModal = false;

            this._showToast(
                'Success',
                this.labels?.rideCreatedToast || 'Your ride requests have been created.',
                'success'
            );

            // Reset cards
            this.cards = [createBlankCard(this.recordId || null)];

        } catch (error) {
            this.isSaving = false;
            this._showToast(
                'Error',
                error?.body?.message || 'Something went wrong saving your rides.',
                'error'
            );
        }
    }

    /* ── Validation ── */
    _validateCard(card) {
        const errors = {};

        if (!card.pickupLocationId) errors.pickupLocation = 'Pickup Location is required';
        if (!card.destinationLocationId) errors.destinationLocation = 'Destination is required';

        if (
            card.pickupLocationId &&
            card.destinationLocationId &&
            card.pickupLocationId === card.destinationLocationId
        ) {
            errors.destinationLocation = 'Destination must be different from Pickup';
        }

        if (!card.rideDate) errors.rideDate = 'Date is required';

        if (card.rideDate) {
            const rideDate = new Date(card.rideDate);
            const minDate = new Date();
            minDate.setDate(minDate.getDate() + 3);

            if (rideDate < minDate) {
                errors.rideDate = 'Date must be at least 3 days from today';
            }
        }

        if (card.isRoundTrip) {
            if (!card.appointmentStartTime) errors.appointmentStartTime = 'Start Time is required';
            if (!card.approximateEndTime) errors.approximateEndTime = 'End Time is required';

            if (
                card.appointmentStartTime &&
                card.approximateEndTime &&
                card.appointmentStartTime === card.approximateEndTime
            ) {
                errors.timeOrder = 'Start and End time cannot be the same';
            }

            if (
                card.appointmentStartTime &&
                card.approximateEndTime &&
                card.appointmentStartTime > card.approximateEndTime
            ) {
                errors.timeOrder = 'End Time must be after Start Time';
            }
        } else {
            const hasTime = card.appointmentStartTime || card.approximateEndTime;
            if (!hasTime) errors.time = 'Time is required';
        }

        return errors;
    }

    _showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
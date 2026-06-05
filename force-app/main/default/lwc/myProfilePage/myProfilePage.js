import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

/* ── NEW labels ── */
import ride_MyProfile             from '@salesforce/label/c.ride_MyProfile';
import ride_EditProfile           from '@salesforce/label/c.ride_EditProfile';
import ride_Save                  from '@salesforce/label/c.ride_Save';
import ride_PrimaryContactNumber  from '@salesforce/label/c.ride_PrimaryContactNumber';
import ride_ContactType           from '@salesforce/label/c.ride_ContactType';
import ride_AlternateContactNumber from '@salesforce/label/c.ride_AlternateContactNumber';
import ride_PermissionVoicemail   from '@salesforce/label/c.ride_PermissionVoicemail';
import ride_PrimaryPickupAddress  from '@salesforce/label/c.ride_PrimaryPickupAddress';
import ride_PreferredLanguage     from '@salesforce/label/c.ride_PreferredLanguage';
import ride_EmergencyContact      from '@salesforce/label/c.ride_EmergencyContact';
import ride_RelationshipToClient  from '@salesforce/label/c.ride_RelationshipToClient';
import ride_AccessibilityNeeds    from '@salesforce/label/c.ride_AccessibilityNeeds';
import ride_ExcludeVehicleTypes   from '@salesforce/label/c.ride_ExcludeVehicleTypes';
import ride_ProfileUpdated        from '@salesforce/label/c.ride_ProfileUpdated';
import ride_UnsavedChanges        from '@salesforce/label/c.ride_UnsavedChanges';
import ride_ValidationError       from '@salesforce/label/c.ride_ValidationError';

/* ── REUSED labels ── */
import ride_Email     from '@salesforce/label/c.ride_Email';
import ride_Name      from '@salesforce/label/c.ride_Name';
import ride_Cancel    from '@salesforce/label/c.ride_Cancel';

const MOCK_DATA = {
    name: 'Natasha Romanoff',
    email: 'natasha.romanoff@emailprovider.com',
    primaryContactNumber: '(555) 555-5555',
    primaryContactType: 'Mobile',
    alternateContactNumber: '(666) 666-6666',
    alternateContactType: 'Landline',
    primaryVoicemailPermission: true,
    alternateVoicemailPermission: true,
    primaryPickupAddress: '8888 Street Address, RD, City Name, Province, M8M 8M8',
    preferredLanguage: 'English',
    emergencyContact: 'Eric Bana',
    relationshipToClient: 'Child',
    emergencyPrimaryNumber: '(555) 555-5555',
    emergencyPrimaryType: 'Mobile',
    emergencyAlternateNumber: '',
    emergencyAlternateType: '',
    emergencyPrimaryVoicemail: true,
    emergencyAlternateVoicemail: false,
    accessibilityNeeds: 'Partial Hearing Loss',
    excludeVehicleTypes: 'Sedan, Mini Van, SUV, Pickup Truck'
};

export default class MyProfilePage extends LightningElement {

    labels = {
        myProfile:              ride_MyProfile,
        editProfile:            ride_EditProfile,
        save:                   ride_Save,
        cancel:                 ride_Cancel,
        name:                   ride_Name,
        email:                  ride_Email,
        primaryContactNumber:   ride_PrimaryContactNumber,
        contactType:            ride_ContactType,
        alternateContactNumber: ride_AlternateContactNumber,
        permissionVoicemail:    ride_PermissionVoicemail,
        primaryPickupAddress:   ride_PrimaryPickupAddress,
        preferredLanguage:      ride_PreferredLanguage,
        emergencyContact:       ride_EmergencyContact,
        relationshipToClient:   ride_RelationshipToClient,
        accessibilityNeeds:     ride_AccessibilityNeeds,
        excludeVehicleTypes:    ride_ExcludeVehicleTypes,
        profileUpdated:         ride_ProfileUpdated,
        unsavedChanges:         ride_UnsavedChanges,
        validationError:        ride_ValidationError
    };

    isEditMode = false;
    isSaving = false;
    formData = {};
    originalData = {};

    contactTypeOptions = [
        { label: 'Mobile', value: 'Mobile' },
        { label: 'Landline', value: 'Landline' }
    ];

    languageOptions = [
        { label: 'English', value: 'English' },
        { label: 'French', value: 'French' }
    ];

    connectedCallback() {
        // TODO: replace with @wire Apex
        this.formData = { ...MOCK_DATA };
        this.originalData = { ...MOCK_DATA };
    }

    /* ── Mode getters ── */
    get isViewMode() { return !this.isEditMode; }
    get notSaving() { return !this.isSaving; }

    /* ── Checkbox view-mode helpers ── */
    get primaryVoicemailUnchecked() { return !this.formData.primaryVoicemailPermission; }
    get alternateVoicemailUnchecked() { return !this.formData.alternateVoicemailPermission; }
    get emergencyPrimaryVoicemailUnchecked() { return !this.formData.emergencyPrimaryVoicemail; }
    get emergencyAlternateVoicemailUnchecked() { return !this.formData.emergencyAlternateVoicemail; }

    /* ── Edit / Cancel / Save ── */
    handleEdit() {
        this.originalData = { ...this.formData };
        this.isEditMode = true;
    }

    handleCancel() {
        const hasChanges = JSON.stringify(this.formData) !== JSON.stringify(this.originalData);
        if (hasChanges) {
            // eslint-disable-next-line no-alert
            const confirmed = confirm(this.labels.unsavedChanges);
            if (!confirmed) return;
        }
        this.formData = { ...this.originalData };
        this.isEditMode = false;
    }

    async handleSave() {
        // Validate
        if (!this.validateForm()) {
            this.showToast('Error', this.labels.validationError, 'error');
            return;
        }

        this.isSaving = true;

        // Simulate Apex call
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            // TODO: real Apex call here
            // await updateProfile({ profileData: this.formData });

            this.originalData = { ...this.formData };
            this.isEditMode = false;
            this.showToast('Success', this.labels.profileUpdated, 'success');
        } catch (error) {
            this.showToast('Error', error.body?.message || 'Save failed', 'error');
        } finally {
            this.isSaving = false;
        }
    }

    /* ── Field handlers ── */
    handleFieldChange(event) {
        const field = event.currentTarget.dataset.field;
        const value = event.detail?.value !== undefined ? event.detail.value : event.target.value;
        this.formData = { ...this.formData, [field]: value };
    }

    handleCheckboxChange(event) {
        const field = event.currentTarget.dataset.field;
        const checked = event.target.checked;
        this.formData = { ...this.formData, [field]: checked };
    }

    /* ── Validation ── */
    validateForm() {
        const inputs = this.template.querySelectorAll('lightning-input, lightning-combobox');
        let allValid = true;
        inputs.forEach(input => {
            if (input.reportValidity && !input.reportValidity()) {
                allValid = false;
            }
        });
        return allValid;
    }

    /* ── Toast ── */
    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
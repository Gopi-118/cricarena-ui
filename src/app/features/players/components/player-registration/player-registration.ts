import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import {
  BattingStyle,
  BowlingStyle,
  Gender,
  PlayerRegistrationRequest,
  PlayerResponse,
  Role,
} from '../../models/PlayerRegistration';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Player } from '../../player';

@Component({
  selector: 'app-player-registration',
  imports: [ReactiveFormsModule],
  templateUrl: './player-registration.html',
  styleUrl: './player-registration.scss',
})
export class PlayerRegistration {
  private fb = inject(FormBuilder);
  private playerService = inject(Player);
  @ViewChild('playerNameInput') private playerNameInput!: ElementRef<HTMLInputElement>;
  @ViewChild('profileImageInput') private profileImageInput!: ElementRef<HTMLInputElement>;
  @ViewChild('roleSelect') private roleSelect?: ElementRef<HTMLSelectElement>;

  isRegistered = false;
  isSubmitting = false;
  errorMessage = '';
  isWelcomeOpen = true;
  isRoleGuidanceOpen = false;
  isPhotoGuidanceOpen = false;
  profileImageTouched = false;
  isPhotoTooLarge = false;
  private hasSeenRoleGuidance = false;
  registeredPlayer: PlayerResponse | null = null;
  profileImageFailed = false;
  readonly defaultPlayerAvatar = '/default-player-avatar.svg';
  private readonly maxProfileImageSize = 5 * 1024 * 1024;

  genderOptions = [
    { value: Gender.MALE, label: 'Male' },
    { value: Gender.FEMALE, label: 'Female' },
  ];
  battingStyles = [
    { value: BattingStyle.RIGHT_HANDED_BATSMAN, label: 'Right-hand batter' },
    { value: BattingStyle.LEFT_HANDED_BATSMAN, label: 'Left-hand batter' },
  ];
  bowlingStyles = [
    { value: BowlingStyle.RIGHT_ARM_FAST_BOWLER, label: 'Right-arm fast' },
    { value: BowlingStyle.LEFT_ARM_FAST_BOWLER, label: 'Left-arm fast' },
    { value: BowlingStyle.RIGHT_ARM_SPIN_BOWLER, label: 'Right-arm spin' },
    { value: BowlingStyle.LEFT_ARM_SPIN_BOWLER, label: 'Left-arm spin' },
  ];
  roles = [
    { value: Role.BATSMAN, label: 'Batter' },
    { value: Role.BOWLER, label: 'Bowler' },
    { value: Role.ALL_ROUNDER, label: 'All-rounder' },
    { value: Role.WICKET_KEEPER, label: 'Wicket-keeper' },
  ];

  selectedImage: File | null = null;

  get profileImageErrorMessage(): string | null {
    if (!this.profileImageTouched || this.selectedImage) {
      return null;
    }

    return this.isPhotoTooLarge
      ? 'Photo must be smaller than 5 MB. Please choose another photo.'
      : 'A profile photo is required.';
  }

  // Reactive form
  playerForm = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],

    mobileNumber: ['', [Validators.required, Validators.pattern('^[6-9][0-9]{9}$')]],

    gender: [null as Gender | null, Validators.required],

    battingStyle: [null as BattingStyle | null, Validators.required],

    bowlingStyle: [null as BowlingStyle | null, Validators.required],

    role: [null as Role | null, Validators.required],

    city: [''],
  });

  confettiPieces = Array.from({ length: 45 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    color: ['#16a34a', '#facc15', '#3b82f6', '#f97316', '#ec4899'][i % 5],
  }));

  hasFieldError(controlName: keyof typeof this.playerForm.controls): boolean {
    const control = this.playerForm.controls[controlName];
    return control.invalid && control.touched;
  }

  fieldErrorMessage(controlName: keyof typeof this.playerForm.controls): string | null {
    if (!this.hasFieldError(controlName)) {
      return null;
    }

    const control = this.playerForm.controls[controlName];
    if (control.hasError('required')) {
      const requiredMessages: Record<keyof typeof this.playerForm.controls, string> = {
        name: 'Player name is required.',
        mobileNumber: 'Mobile number is required.',
        gender: 'Please select a gender.',
        battingStyle: 'Please select a batting style.',
        bowlingStyle: 'Please select a bowling style.',
        role: 'Please select a playing role.',
        city: '',
      };
      return requiredMessages[controlName];
    }

    if (controlName === 'name' && control.hasError('pattern')) {
      return 'Player name is required.';
    }

    if (controlName === 'mobileNumber' && control.hasError('pattern')) {
      return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }

    return null;
  }

  get profileImageSrc(): string {
    const imageUrl = this.registeredPlayer?.profileImageUrl;
    return this.profileImageFailed || !imageUrl ? this.defaultPlayerAvatar : imageUrl;
  }

  onProfileImageError(): void {
    this.profileImageFailed = true;
  }

  closeRoleGuidance(): void {
    this.isRoleGuidanceOpen = false;
    this.roleSelect?.nativeElement.focus();
  }

  closeWelcome(): void {
    this.isWelcomeOpen = false;
    this.playerNameInput.nativeElement.focus();
  }

  onRoleSelectFocus(): void {
    this.showRoleGuidanceOnce();
  }

  onRoleSelectPointerDown(event: PointerEvent): void {
    if (!this.hasSeenRoleGuidance) {
      event.preventDefault();
    }
  }

  onRoleSelectClick(event: MouseEvent): void {
    if (!this.hasSeenRoleGuidance) {
      event.preventDefault();
      this.showRoleGuidanceOnce();
    } else if (this.isRoleGuidanceOpen) {
      event.preventDefault();
    }
  }

  private showRoleGuidanceOnce(): void {
    if (!this.hasSeenRoleGuidance) {
      this.hasSeenRoleGuidance = true;
      this.isRoleGuidanceOpen = true;
    }
  }

  openPhotoGuidance(): void {
    this.isPhotoGuidanceOpen = true;
  }

  closePhotoGuidance(): void {
    this.isPhotoGuidanceOpen = false;
  }

  openProfileImagePicker(): void {
    this.closePhotoGuidance();
    this.profileImageInput.nativeElement.click();
  }

  // Capture selected profile image
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.profileImageTouched = true;
      const file = input.files[0];

      if (file.size >= this.maxProfileImageSize) {
        this.selectedImage = null;
        this.isPhotoTooLarge = true;
        input.value = '';
        this.isPhotoGuidanceOpen = true;
        return;
      }

      this.selectedImage = file;
      this.isPhotoTooLarge = false;
    }
  }

  // Submit registration
 onSubmit(): void {

  console.log('1. Register button clicked');

  if (this.playerForm.invalid || !this.selectedImage) {
    console.log('2. Form validation failed', this.playerForm.value);
    this.playerForm.markAllAsTouched();
    this.profileImageTouched = true;
    return;
  }

  if (this.isSubmitting) {
    console.log('Already submitting');
    return;
  }

  this.isSubmitting = true;
  this.errorMessage = '';

  const formValue = this.playerForm.getRawValue();

  const request: PlayerRegistrationRequest = {
    name: formValue.name!,
    mobileNumber: formValue.mobileNumber!,
    gender: formValue.gender!,
    battingStyle: formValue.battingStyle!,
    bowlingStyle: formValue.bowlingStyle!,
    role: formValue.role!,
    city: formValue.city || undefined,
    profileImage: this.selectedImage
  };

  console.log('3. Request created:', request);

  this.playerService.registerPlayer(request).subscribe({

    next: (response) => {
      this.registeredPlayer = response;
      this.profileImageFailed = false;
      this.isRegistered = true;
      this.isSubmitting = false;
    },

    error: (error) => {
      console.error('5. API error:', error);

      this.errorMessage =
        error.error?.message || 'Registration failed. Please try again.';

      this.isSubmitting = false;
    },

    complete: () => {
      console.log('6. API request completed');
    }

  });
}
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { PlayerRegistration } from './player-registration';
import { Player } from '../../player';
import {
  BattingStyle,
  BowlingStyle,
  Gender,
  PlayerResponse,
  Role,
} from '../../models/PlayerRegistration';

describe('PlayerRegistration', () => {
  let component: PlayerRegistration;
  let fixture: ComponentFixture<PlayerRegistration>;
  let registerPlayerSpy: jasmine.Spy;

  beforeEach(async () => {
    registerPlayerSpy = jasmine.createSpy().and.returnValue(of({}));
    await TestBed.configureTestingModule({
      imports: [PlayerRegistration],
      providers: [
        {
          provide: Player,
          useValue: { registerPlayer: registerPlayerSpy },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlayerRegistration);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the GPL Season 8 welcome popup first and focuses the form on register', () => {
    const dialog = fixture.nativeElement.querySelector('.welcome-dialog') as HTMLElement;
    expect(dialog.textContent).toContain('Welcome to Garapadu Premier League – Season 8!');
    expect(dialog.textContent).toContain('హాయ్ గారపాడు క్రికెట్ లవర్స్!');
    expect(dialog.textContent).toContain('Register Now & Be Part of GPL Season 8!');

    (dialog.querySelector('.welcome-register') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.welcome-dialog')).toBeNull();
    expect(fixture.nativeElement.querySelector('#playerName')).toBe(document.activeElement);
  });

  it('blocks the first role dropdown tap until guidance is read', () => {
    component.closeWelcome();
    fixture.detectChanges();

    const roleSelect = fixture.nativeElement.querySelector('#playingRole') as HTMLSelectElement;
    const pointerDown = new PointerEvent('pointerdown', { bubbles: true, cancelable: true });
    roleSelect.dispatchEvent(pointerDown);
    fixture.detectChanges();

    expect(pointerDown.defaultPrevented).toBeTrue();
    expect(fixture.nativeElement.querySelector('.role-choice-dialog')).toBeNull();

    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    roleSelect.dispatchEvent(click);
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('.role-choice-dialog') as HTMLElement;
    expect(click.defaultPrevented).toBeTrue();
    expect(dialog.textContent).toContain('Batsman');
    expect(dialog.textContent).toContain('Bowler');
    expect(dialog.textContent).toContain('All-Rounder');

    (dialog.querySelector('.role-guidance-select') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.role-choice-dialog')).toBeNull();
    expect(document.activeElement?.id).toBe('playingRole');
  });

  it('shows Telugu photo guidance before opening the file picker', () => {
    component.isWelcomeOpen = false;
    component.isRoleGuidanceOpen = false;
    fixture.detectChanges();

    const fileInput = fixture.nativeElement.querySelector('#profileImage') as HTMLInputElement;
    spyOn(fileInput, 'click');
    (fixture.nativeElement.querySelector('.profile-upload-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('.photo-guidance-dialog') as HTMLElement;
    expect(dialog.textContent).toContain('వేలం');
    expect(dialog.textContent).toContain('ఒక్కరి ఫోటో మాత్రమే');
    expect(dialog.textContent).toContain('ఇతర వ్యక్తులు లేదా వస్తువులు');
    expect(dialog.textContent).toContain('ముఖం స్పష్టంగా కనిపించే');
    expect(fileInput.click).not.toHaveBeenCalled();

    (dialog.querySelector('.photo-guidance-select') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fileInput.click).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.photo-guidance-dialog')).toBeNull();
  });

  it('shows required-field errors after an invalid submit', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(7);
    expect(fixture.nativeElement.querySelector('#name-error').textContent).toContain(
      'Player name is required.',
    );
    expect(fixture.nativeElement.querySelector('#mobile-error').textContent).toContain(
      'Mobile number is required.',
    );
    expect(fixture.nativeElement.querySelector('#profileImage-error').textContent).toContain(
      'profile photo is required',
    );
    expect(registerPlayerSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.field.has-error')).toBeTruthy();
  });

  it('rejects photos that are 5 MB or larger and opens the size guidance popup', () => {
    component.closeWelcome();
    component.isRoleGuidanceOpen = false;
    fixture.detectChanges();

    const fileInput = fixture.nativeElement.querySelector('#profileImage') as HTMLInputElement;
    const oversizedPhoto = new File(
      [new Uint8Array(5 * 1024 * 1024)],
      'large.jpg',
      { type: 'image/jpeg' },
    );
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [oversizedPhoto] });
    fileInput.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.selectedImage).toBeNull();
    expect(fixture.nativeElement.querySelector('.photo-guidance-dialog').textContent).toContain(
      'Photo must be smaller than 5 MB.',
    );
    expect(fixture.nativeElement.querySelector('#profileImage-error').textContent).toContain(
      'smaller than 5 MB',
    );

    component.closePhotoGuidance();
    const validPhoto = new File(
      [new Uint8Array(5 * 1024 * 1024 - 1)],
      'small.jpg',
      { type: 'image/jpeg' },
    );
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [validPhoto] });
    fileInput.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.selectedImage).toBe(validPhoto);
    expect(component.profileImageErrorMessage).toBeNull();
  });

  it('shows a format-specific mobile number error', () => {
    component.playerForm.controls.mobileNumber.setValue('123');
    component.playerForm.controls.mobileNumber.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#mobile-error').textContent).toContain(
      'valid 10-digit Indian mobile number',
    );
  });

  it('displays friendly option labels while retaining enum values', () => {
    expect(component.battingStyles[0]).toEqual({
      value: BattingStyle.RIGHT_HANDED_BATSMAN,
      label: 'Right-hand batter',
    });
    expect(component.roles.map((option) => option.label)).toContain('All-rounder');
  });

  it('shows the returned player image, name, and confirmation message', () => {
    const player: PlayerResponse = {
      id: '1',
      playerId: 'PLAYER-1',
      name: 'Aarav Patel',
      mobileNumber: '9876543210',
      profileImageUrl: 'https://example.com/player.jpg',
      gender: Gender.MALE,
      battingStyle: BattingStyle.RIGHT_HANDED_BATSMAN,
      bowlingStyle: BowlingStyle.RIGHT_ARM_FAST_BOWLER,
      role: Role.BATSMAN,
      city: 'Garapadu',
      isActive: true,
      createdAt: '',
      updatedAt: '',
    };
    registerPlayerSpy.and.returnValue(of(player));
    component.playerForm.setValue({
      name: player.name,
      mobileNumber: player.mobileNumber,
      gender: player.gender,
      battingStyle: player.battingStyle,
      bowlingStyle: player.bowlingStyle,
      role: player.role,
      city: player.city,
    });
    component.selectedImage = new File(['photo'], 'player.jpg', { type: 'image/jpeg' });

    component.onSubmit();
    fixture.detectChanges();

    const avatar = fixture.nativeElement.querySelector('.registered-player-avatar') as HTMLImageElement;
    expect(avatar.getAttribute('src')).toBe(player.profileImageUrl);
    expect(avatar.nextElementSibling?.textContent).toContain(player.name);
    expect(fixture.nativeElement.querySelector('.confirmation-message').textContent).toContain(
      'Welcome to CricArena! Your player profile has been created successfully.',
    );

    avatar.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(avatar.getAttribute('src')).toBe('/default-player-avatar.svg');
  });

  it('uses the default avatar when the API has no profile image URL', () => {
    component.registeredPlayer = {
      id: '1',
      playerId: 'PLAYER-1',
      name: 'Aarav Patel',
      mobileNumber: '9876543210',
      profileImageUrl: null,
      gender: Gender.MALE,
      battingStyle: BattingStyle.RIGHT_HANDED_BATSMAN,
      bowlingStyle: BowlingStyle.RIGHT_ARM_FAST_BOWLER,
      role: Role.BATSMAN,
      city: 'Garapadu',
      isActive: true,
      createdAt: '',
      updatedAt: '',
    };
    component.isRegistered = true;
    fixture.detectChanges();

    const avatar = fixture.nativeElement.querySelector('.registered-player-avatar') as HTMLImageElement;
    expect(avatar.getAttribute('src')).toBe('/default-player-avatar.svg');
    expect(avatar.alt).toBe('Aarav Patel profile photo');
  });
});

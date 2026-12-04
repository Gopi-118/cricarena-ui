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

  it('shows required-field errors after an invalid submit', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(6);
    expect(fixture.nativeElement.querySelector('#name-error').textContent).toContain(
      'Player name is required.',
    );
    expect(fixture.nativeElement.querySelector('#mobile-error').textContent).toContain(
      'Mobile number is required.',
    );
    expect(fixture.nativeElement.querySelector('.field.has-error')).toBeTruthy();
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

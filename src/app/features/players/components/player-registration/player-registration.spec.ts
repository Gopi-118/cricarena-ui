import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { PlayerRegistration } from './player-registration';
import { Player } from '../../player';
import { BattingStyle } from '../../models/PlayerRegistration';

describe('PlayerRegistration', () => {
  let component: PlayerRegistration;
  let fixture: ComponentFixture<PlayerRegistration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerRegistration],
      providers: [
        {
          provide: Player,
          useValue: { registerPlayer: jasmine.createSpy().and.returnValue(of({})) },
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
});

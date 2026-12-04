export interface PlayerRegistrationRequest {
  name: string;
  mobileNumber: string;
  gender: Gender;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  role: Role;
  city?: string;
  profileImage?: File | null;
}

export interface PlayerResponse {
  id: string;
  playerId: string;
  name: string;
  mobileNumber: string;
  profileImageUrl: string | null;
  gender: Gender;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  role: Role;
  city: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export enum BattingStyle {
  RIGHT_HANDED_BATSMAN = 'RIGHT_HANDED_BATSMAN',
  LEFT_HANDED_BATSMAN = 'LEFT_HANDED_BATSMAN',
}

export enum BowlingStyle {
  RIGHT_ARM_FAST_BOWLER = 'RIGHT_ARM_FAST_BOWLER',
  LEFT_ARM_FAST_BOWLER = 'LEFT_ARM_FAST_BOWLER',
  RIGHT_ARM_SPIN_BOWLER = 'RIGHT_ARM_SPIN_BOWLER',
  LEFT_ARM_SPIN_BOWLER = 'LEFT_ARM_SPIN_BOWLER',
}

export enum Role {
  BATSMAN = 'BATSMAN',
  BOWLER = 'BOWLER',
  ALL_ROUNDER = 'ALL_ROUNDER',
  WICKET_KEEPER = 'WICKET_KEEPER',
}

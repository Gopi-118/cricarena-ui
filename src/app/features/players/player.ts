import { inject, Injectable } from '@angular/core';
import { PlayerRegistrationRequest, PlayerResponse } from './models/PlayerRegistration';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Player {
  private http = inject(HttpClient);

  private apiUrl = 'https://cricarena-api.onrender.com/api/v1/players/register';

  registerPlayer(request: PlayerRegistrationRequest): Observable<PlayerResponse> {
    const formData = new FormData();

    formData.append('name', request.name);
    formData.append('mobileNumber', request.mobileNumber);
    formData.append('gender', request.gender);
    formData.append('battingStyle', request.battingStyle);
    formData.append('bowlingStyle', request.bowlingStyle);
    formData.append('role', request.role);

    if (request.city) {
      formData.append('city', request.city);
    }

    if (request.profileImage) {
      formData.append('profileImage', request.profileImage);
    }

    return this.http.post<PlayerResponse>(this.apiUrl, formData);
  }
}

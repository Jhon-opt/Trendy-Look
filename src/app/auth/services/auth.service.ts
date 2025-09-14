import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AuthResponse } from '@auth/interfaces/auth-response.interfaces';
import { User } from '@auth/interfaces/users.interfaces';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';


type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';
const baseURL= environment.baseUrl;
@Injectable({ providedIn: 'root' })
export class AuthService {

    private _authStatus = signal<AuthStatus>('checking');
    private _user = signal<User | null>(null);
    private _token = signal<string | null>(localStorage.getItem('token'));

    private http = inject(HttpClient);
    //stream stream stream  cambio por la version de angular
    chechStatusResource = rxResource({
  stream: () => this.checkStatus(),
});
    authStatus = computed<AuthStatus>(() => {
    if (this._authStatus() === 'checking') return 'checking';

    if (this._user()) {
        return 'authenticated';
    }

    return 'not-authenticated';
});

user = computed(() => this._user());
token = computed(() => this._token());
isAdminGuard = computed(() => this._user()?.roles.includes('admin') ?? false);

login (email: string, password: string):Observable<boolean>{

  return this.http.post<AuthResponse>(`${baseURL}/auth/login`,{email,password}).pipe(
   map(resp =>this.handleAuthResponse(resp)),

    catchError((error: any)=>this.handleAuthError(error))

  )
}

 register (email: string, password: string,fullName:string):Observable<boolean>{
   const body = { email, password, fullName };
  console.log('➡️ Enviando al backend:', body);
  return this.http.post<AuthResponse>(`${baseURL}/auth/register`,{email,password,fullName}).pipe(
    map(resp =>this.handleAuthResponse(resp)),
   catchError((error: any)=>this.handleAuthError(error))
  )

}



//todo cache 
checkStatus():Observable<boolean>{
const token = localStorage.getItem('token');
if(!token){
  this.logout();
  return of(false);
}
return this.http.get<AuthResponse>(`${baseURL}/auth/check-status`,{
  // headers:{
  //   Authorization: `Bearer ${token}`
  // }
}).pipe(
  map(resp =>this.handleAuthResponse(resp)),

    catchError((error: any)=>this.handleAuthError(error))
  )

}

logout(){
    this._user.set(null);
      this._token.set(null);
      this._authStatus.set('not-authenticated');
    localStorage.removeItem('token');
  }

  //ejemplo de aplicacion de metodologia DRY

  private handleAuthResponse(resp: AuthResponse) {
     this._user.set(resp.user);
      this._authStatus.set('authenticated');
      this._token.set(resp.token);
      localStorage.setItem('token',resp.token);

      return true;
  }

  private handleAuthError(error:any) {

    this.logout();
    return of(false);
  }




}

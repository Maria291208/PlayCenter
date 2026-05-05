import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../../services/supabase';

export const authGuard: CanActivateFn = () => {
  const supabaseService = inject(SupabaseService  );
  const router = inject(Router);

  // ojo: es signal → se usa con ()
  if (supabaseService.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
/*
@Component({
  selector: 'app-auth.guard',
  imports: [],
  templateUrl: './auth.guard.html',
  styleUrl: './auth.guard.css',
})
export class AuthGuard {}*/

import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { FavoriteService } from './core/services/favorite.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar />
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    main {
      min-height: calc(100vh - 64px);
      background: #e8e8e0;
    }
  `]
})
export class AppComponent implements OnInit {
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private favorites = inject(FavoriteService);

  ngOnInit() {
    if (this.auth.isLoggedIn) {
      this.cart.load().subscribe();
      this.favorites.load().subscribe();
    }
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product, Category } from '../../core/models/models';

type AdminTab = 'products' | 'categories';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-brand">⚙ Admin</div>
        <nav class="admin-nav">
          <button class="nav-item" [class.active]="tab() === 'products'" (click)="tab.set('products')">
            📦 Productos
          </button>
          <button class="nav-item" [class.active]="tab() === 'categories'" (click)="tab.set('categories')">
            🏷 Categorías
          </button>
        </nav>
      </aside>

      <main class="admin-main">
        @if (tab() === 'products') {
          <div class="admin-section">
            <div class="section-header">
              <h2>Productos</h2>
              <button class="btn-add" (click)="openProductForm()">+ Nuevo Producto</button>
            </div>

            @if (showProductForm()) {
              <div class="modal-overlay" (click)="closeProductForm()">
                <div class="modal" (click)="$event.stopPropagation()">
                  <h3 class="modal-title">{{ editingProduct ? 'Editar' : 'Nuevo' }} Producto</h3>
                  <div class="form-group">
                    <label>Nombre</label>
                    <input class="form-input" type="text" [(ngModel)]="pForm.name" placeholder="Nombre del producto" />
                  </div>
                  <div class="form-group">
                    <label>Descripción</label>
                    <textarea class="form-input" rows="3" [(ngModel)]="pForm.description" placeholder="Descripción..."></textarea>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Precio</label>
                      <input class="form-input" type="number" [(ngModel)]="pForm.price" placeholder="0.00" />
                    </div>
                    <div class="form-group">
                      <label>Categoría</label>
                      <select class="form-input" [(ngModel)]="pForm.categoryId">
                        <option [value]="0">-- Seleccionar --</option>
                        @for (c of categories(); track c.id) {
                          <option [value]="c.id">{{ c.name }}</option>
                        }
                      </select>
                    </div>
                  </div>
                  <div class="form-group">
                    <label>URL de imagen</label>
                    <input class="form-input" type="text" [(ngModel)]="pForm.imageUrl" placeholder="https://..." />
                  </div>
                  <div class="form-checks">
                    <label class="check-label">
                      <input type="checkbox" [(ngModel)]="pForm.isFeatured" />
                      <span>Destacado</span>
                    </label>
                    <label class="check-label">
                      <input type="checkbox" [(ngModel)]="pForm.active" />
                      <span>Activo</span>
                    </label>
                  </div>
                  @if (formError()) {
                    <div class="alert-error">{{ formError() }}</div>
                  }
                  <div class="modal-actions">
                    <button class="btn-cancel" (click)="closeProductForm()">Cancelar</button>
                    <button class="btn-save" (click)="saveProduct()" [disabled]="saving()">
                      {{ saving() ? 'Guardando...' : 'Guardar' }}
                    </button>
                  </div>
                </div>
              </div>
            }

            @if (loadingProducts()) {
              <div class="loading">Cargando...</div>
            } @else {
              <div class="admin-table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Precio</th>
                      <th>Activo</th>
                      <th>Destacado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of products(); track p.id) {
                      <tr>
                        <td class="col-id">{{ p.id }}</td>
                        <td class="col-name">{{ p.name }}</td>
                        <td>$ {{ p.price | number:'1.0-0' }}</td>
                        <td><span class="badge" [class.badge-on]="p.active">{{ p.active ? 'Sí' : 'No' }}</span></td>
                        <td><span class="badge" [class.badge-on]="p.isFeatured">{{ p.isFeatured ? 'Sí' : 'No' }}</span></td>
                        <td class="col-actions">
                          <button class="btn-edit" (click)="openProductForm(p)">Editar</button>
                          <button class="btn-delete" (click)="deleteProduct(p.id)">Eliminar</button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

        @if (tab() === 'categories') {
          <div class="admin-section">
            <div class="section-header">
              <h2>Categorías</h2>
              <button class="btn-add" (click)="openCategoryForm()">+ Nueva Categoría</button>
            </div>

            @if (showCategoryForm()) {
              <div class="modal-overlay" (click)="closeCategoryForm()">
                <div class="modal" (click)="$event.stopPropagation()">
                  <h3 class="modal-title">{{ editingCategory ? 'Editar' : 'Nueva' }} Categoría</h3>
                  <div class="form-group">
                    <label>Nombre</label>
                    <input class="form-input" type="text" [(ngModel)]="cForm.name" placeholder="Nombre de la categoría" />
                  </div>
                  <div class="form-group">
                    <label>Descripción</label>
                    <input class="form-input" type="text" [(ngModel)]="cForm.description" placeholder="Descripción..." />
                  </div>
                  @if (formError()) {
                    <div class="alert-error">{{ formError() }}</div>
                  }
                  <div class="modal-actions">
                    <button class="btn-cancel" (click)="closeCategoryForm()">Cancelar</button>
                    <button class="btn-save" (click)="saveCategory()" [disabled]="saving()">
                      {{ saving() ? 'Guardando...' : 'Guardar' }}
                    </button>
                  </div>
                </div>
              </div>
            }

            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of categories(); track c.id) {
                    <tr>
                      <td class="col-id">{{ c.id }}</td>
                      <td class="col-name">{{ c.name }}</td>
                      <td>{{ c.description }}</td>
                      <td class="col-actions">
                        <button class="btn-edit" (click)="openCategoryForm(c)">Editar</button>
                        <button class="btn-delete" (click)="deleteCategory(c.id)">Eliminar</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .admin-layout { display: flex; min-height: calc(100vh - 64px); }
    .admin-sidebar { width: 220px; background: #1a1a1a; padding: 32px 16px; flex-shrink: 0; }
    .admin-brand { color: #2ecfab; font-size: 18px; font-weight: 800; letter-spacing: 2px; padding: 0 12px; margin-bottom: 32px; }
    .admin-nav { display: flex; flex-direction: column; gap: 4px; }
    .nav-item { text-align: left; background: transparent; border: none; color: #aaa; padding: 10px 14px; border-radius: 10px; font-size: 14px; font-family: 'Segoe UI', sans-serif; cursor: pointer; transition: all 0.15s; }
    .nav-item:hover, .nav-item.active { background: rgba(46,207,171,0.12); color: #2ecfab; }
    .admin-main { flex: 1; padding: 40px 36px; overflow-x: auto; }
    .admin-section { max-width: 1000px; }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
    .section-header h2 { font-size: 24px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .btn-add { background: #2ecfab; color: #1a1a1a; border: none; border-radius: 20px; padding: 10px 20px; font-size: 14px; font-weight: 700; font-family: 'Segoe UI', sans-serif; cursor: pointer; transition: opacity 0.2s; }
    .btn-add:hover { opacity: 0.85; }
    .loading { text-align: center; padding: 40px; color: #999; }
    .admin-table-wrap { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    .admin-table { width: 100%; border-collapse: collapse; }
    .admin-table th { background: #f8f8f4; padding: 14px 16px; text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #888; border-bottom: 1px solid #eee; }
    .admin-table td { padding: 14px 16px; font-size: 13px; color: #333; border-bottom: 1px solid #f5f5f0; }
    .admin-table tr:last-child td { border-bottom: none; }
    .col-id { color: #aaa; font-size: 12px; }
    .col-name { font-weight: 600; color: #1a1a1a; }
    .col-actions { display: flex; gap: 8px; }
    .badge { font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; background: #f0f0ea; color: #999; }
    .badge.badge-on { background: rgba(46,207,171,0.12); color: #0a9a7a; }
    .btn-edit { background: rgba(46,207,171,0.1); color: #0a9a7a; border: none; border-radius: 8px; padding: 5px 12px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'Segoe UI', sans-serif; }
    .btn-delete { background: rgba(220,50,50,0.08); color: #c03030; border: none; border-radius: 8px; padding: 5px 12px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'Segoe UI', sans-serif; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .modal { background: #fff; border-radius: 20px; padding: 36px; max-width: 520px; width: 100%; max-height: 90vh; overflow-y: auto; }
    .modal-title { font-size: 20px; font-weight: 800; color: #1a1a1a; margin: 0 0 24px; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-size: 11px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
    .form-input { width: 100%; padding: 10px 14px; border: 1px solid #e0e0e0; border-radius: 10px; font-size: 14px; font-family: 'Segoe UI', sans-serif; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
    .form-input:focus { border-color: #2ecfab; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-checks { display: flex; gap: 20px; margin-bottom: 16px; }
    .check-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #555; cursor: pointer; }
    .alert-error { background: #fff0f0; border: 1px solid #fcc; color: #c33; border-radius: 8px; padding: 10px 14px; font-size: 12px; margin-bottom: 16px; }
    .modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
    .btn-cancel { background: #f5f5f5; color: #555; border: none; border-radius: 12px; padding: 10px 20px; font-size: 14px; font-family: 'Segoe UI', sans-serif; cursor: pointer; }
    .btn-save { background: #2ecfab; color: #1a1a1a; border: none; border-radius: 12px; padding: 10px 24px; font-size: 14px; font-weight: 700; font-family: 'Segoe UI', sans-serif; cursor: pointer; }
    .btn-save:disabled { opacity: 0.5; cursor: default; }
  `]
})
export class AdminComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  tab = signal<AdminTab>('products');
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loadingProducts = signal(true);

  showProductForm = signal(false);
  showCategoryForm = signal(false);
  editingProduct: Product | null = null;
  editingCategory: Category | null = null;
  saving = signal(false);
  formError = signal('');

  pForm = { name: '', description: '', price: 0, categoryId: 0, imageUrl: '', isFeatured: false, active: true };
  cForm = { name: '', description: '' };

  ngOnInit() {
    this.loadProducts();
    this.categoryService.getAll().subscribe(cats => this.categories.set(cats));
  }

  loadProducts() {
    this.loadingProducts.set(true);
    this.productService.getProducts({ size: 100 }).subscribe(res => {
      this.products.set(res.content);
      this.loadingProducts.set(false);
    });
  }

  openProductForm(p?: Product) {
    this.editingProduct = p ?? null;
    this.formError.set('');
    if (p) {
      this.pForm = { name: p.name, description: p.description, price: p.price, categoryId: p.categoryId, imageUrl: p.imageUrl ?? '', isFeatured: p.isFeatured, active: p.active };
    } else {
      this.pForm = { name: '', description: '', price: 0, categoryId: 0, imageUrl: '', isFeatured: false, active: true };
    }
    this.showProductForm.set(true);
  }

  closeProductForm() {
    this.showProductForm.set(false);
    this.editingProduct = null;
  }

  saveProduct() {
    if (!this.pForm.name || !this.pForm.price) { this.formError.set('Nombre y precio son obligatorios.'); return; }
    this.saving.set(true);
    this.formError.set('');
    const payload = { ...this.pForm, imageUrl: this.pForm.imageUrl || null };
    const obs = this.editingProduct
      ? this.productService.update(this.editingProduct.id, payload)
      : this.productService.create(payload);
    obs.subscribe({
      next: () => { this.loadProducts(); this.closeProductForm(); this.saving.set(false); },
      error: err => { this.formError.set(err.error?.message ?? 'Error al guardar.'); this.saving.set(false); }
    });
  }

  deleteProduct(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;
    this.productService.delete(id).subscribe(() => this.loadProducts());
  }

  openCategoryForm(c?: Category) {
    this.editingCategory = c ?? null;
    this.formError.set('');
    this.cForm = c ? { name: c.name, description: c.description } : { name: '', description: '' };
    this.showCategoryForm.set(true);
  }

  closeCategoryForm() {
    this.showCategoryForm.set(false);
    this.editingCategory = null;
  }

  saveCategory() {
    if (!this.cForm.name) { this.formError.set('El nombre es obligatorio.'); return; }
    this.saving.set(true);
    this.formError.set('');
    const obs = this.editingCategory
      ? this.categoryService.update(this.editingCategory.id, this.cForm)
      : this.categoryService.create(this.cForm);
    obs.subscribe({
      next: () => {
        this.categoryService.getAll().subscribe(cats => this.categories.set(cats));
        this.closeCategoryForm();
        this.saving.set(false);
      },
      error: err => { this.formError.set(err.error?.message ?? 'Error al guardar.'); this.saving.set(false); }
    });
  }

  deleteCategory(id: number) {
    if (!confirm('¿Eliminar esta categoría?')) return;
    this.categoryService.delete(id).subscribe(() => {
      this.categoryService.getAll().subscribe(cats => this.categories.set(cats));
    });
  }
}

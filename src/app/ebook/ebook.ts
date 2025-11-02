import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { Bookservice } from '../services/bookservice';
import { Book } from '../interfaces/book';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api';

@Component({
  selector: 'app-ebook',
  imports: [CommonModule, FormsModule],
  templateUrl: './ebook.html',
  styleUrl: './ebook.css'
})
export class Ebook {
  ebooks = signal<Book[]>([]);
  formEbook = signal<Book>(this.emptyEbook())
  isEditMode = signal(false);
  constructor(private ebookService: Bookservice, private api: ApiService) {
    this.loadEbooks();
  }
  showForm = false;

  toggleForm() {
    this.showForm = !this.showForm;
  }


  private emptyEbook(): Book {
    return {
      id: '',
      title: '',
      image: '',
      category: '',
      author: '',
      description: '',
      price: 0,
      discount: 0,
      stock: 0,
      publishDate: '',
    };
  }
  private validateForm(): boolean {
    const f = this.formEbook();
    if (!f.title.trim())
      return alert('Vui lòng nhập tiêu đề sách'), false; if (f.price <= 0 || isNaN(f.price))
      return alert('Giá phải lớn hơn 0'), false;
    return true;
  }
  loadEbooks(): void {
    this.api.getBooks().subscribe({
      next: data => this.ebooks.set(data),
      error: err => console.error('Load ebooks error', err)
    });
  }
   submitForm(): void {
    if (!this.validateForm()) return;
    const f = { ...this.formEbook() };

    if (this.isEditMode()) {
      // update
      this.api.updateBook(f.id!, f).subscribe({
        next: () => {
          this.loadEbooks();
          this.resetForm();
        },
        error: err => console.error('Update error', err)
      });
    } else {
      // create - ensure id is set (json-server will create id if omitted, but set for consistency)
      const newBook: Book = { ...f, id: Date.now().toString() };
      this.api.createBook(newBook).subscribe({
        next: () => {
          this.loadEbooks();
          this.resetForm();
        },
        error: err => console.error('Create error', err)
      });
    }
  }
  editEbook(ebook: Book): void {
    this.isEditMode.set(true);
    this.formEbook.set({ ...ebook });

  }
 deleteEbook(id: string): void {
    if (!confirm('Bạn chắc chắn sẽ xóa sách chứ?')) return;
    this.api.deleteBook(id).subscribe({
      next: () => {
        this.loadEbooks();
        this.resetForm();
      },
      error: err => console.error('Delete error', err)
    });
  }
  resetForm(): void {
    this.isEditMode.set(false);
    this.formEbook.set(this.emptyEbook());
    this.showForm = false;
  }
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const reader = new FileReader();
      reader.onload = () => {
        this.formEbook.update(f => ({ ...f, image: reader.result as string }));
      };
      reader.readAsDataURL(input.files[0]);
    }
  }
}

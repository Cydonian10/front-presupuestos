import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { LucideX, LucidePencil, LucideLogOut } from '@lucide/angular';
import { SessionStore } from '../../../core/session.store';
import { apiMessage } from '../../../core/interfaces/api';

@Component({
  imports: [DatePipe, FormField, LucideX, LucidePencil, LucideLogOut],
  selector: 'app-profile',
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly session = inject(SessionStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly editing = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly saved = signal(false);
  private readonly model = signal({
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    fechaNacimiento: '',
  });
  protected readonly fields = form(this.model, (f) => {
    required(f.nombres);
    maxLength(f.nombres, 100);
    maxLength(f.apellidoPaterno, 100);
    maxLength(f.apellidoMaterno, 100);
  });

  open() {
    this.editing.set(false);
    this.saved.set(false);
    this.dialog().nativeElement.showModal();
  }

  protected edit() {
    const user = this.session.user()!;
    this.model.set({
      nombres: user.nombres ?? '',
      apellidoPaterno: user.apellidoPaterno ?? '',
      apellidoMaterno: user.apellidoMaterno ?? '',
      fechaNacimiento: user.fechaNacimiento ?? '',
    });
    this.saved.set(false);
    this.error.set('');
    this.editing.set(true);
  }

  protected async save() {
    if (this.busy()) return;
    const data = this.model();
    if (!data.nombres.trim()) {
      this.error.set('Ingresa tus nombres.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.session.update({ ...data, fechaNacimiento: data.fechaNacimiento || null });
      this.editing.set(false);
      this.saved.set(true);
    } catch (error) {
      this.error.set(apiMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}

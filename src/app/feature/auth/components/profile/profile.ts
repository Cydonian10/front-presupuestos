import { Component, ElementRef, inject, input, model, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { LucideX, LucidePencil, LucideLogOut } from '@lucide/angular';
import { AuthApi } from '@auth/services/auth-api';
import { AuthTokens } from '@auth/services/auth-tokens';
import { UserProfile } from '@auth/interfaces/auth';
import { AuthError, authMessage } from '@auth/utils/auth-message';

@Component({
  imports: [DatePipe, FormField, LucideX, LucidePencil, LucideLogOut],
  selector: 'app-profile',
  templateUrl: './profile.html',
})
export class Profile {
  readonly name = input.required<string>();
  readonly initials = input.required<string>();
  readonly user = model.required<UserProfile>();
  private readonly api = inject(AuthApi);
  protected readonly tokens = inject(AuthTokens);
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
    const user = this.user();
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
    this.busy.set(true);
    this.error.set('');
    try {
      if (!data.nombres.trim()) throw new AuthError('Ingresa tus nombres.');
      const id = this.tokens.sessionId();
      const profile = await this.api.updateProfile({
        ...data,
        fechaNacimiento: data.fechaNacimiento || null,
      });
      if (id !== this.tokens.sessionId() || profile.id !== this.user().id) return;
      this.user.set(profile);
      this.editing.set(false);
      this.saved.set(true);
    } catch (error) {
      this.error.set(authMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}

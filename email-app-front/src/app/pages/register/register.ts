import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, User, Mail, Lock, MapPin, Eye, EyeOff } from 'lucide-angular';
import { of } from 'rxjs';
import { RealService } from '../../real-service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink, LucideAngularModule],
  templateUrl: './register.html',
})
export class RegisterComponent {
  // Icons
  readonly UserIcon = User;
  readonly MailIcon = Mail;
  readonly LockIcon = Lock;
  readonly MapPinIcon = MapPin;
  readonly EyeIcon = Eye;
  readonly EyeOffIcon = EyeOff;

  // Password visibility
  showPassword = false;
  showConfirmPassword = false;
  togglePassword() { this.showPassword = !this.showPassword; }
  toggleConfirmPassword() { this.showConfirmPassword = !this.showConfirmPassword; }

  // Form data
  formData = {
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  // Errors
  errors = {
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  loading = false;
  success = false;
  backendError = '';

  private router = inject(Router);
  private api = inject(RealService);

  // Field validation
  ngOnChange(field: string) { this.validateField(field); }

  validateField(field: string) {
    switch(field) {
      case 'name':
        const name = this.formData.name.trim();
        if (!name) this.errors.name = 'Name is required';
        else if (name.split(/\s+/).length < 2) this.errors.name = 'Enter at least two names';
        else if (!/^[A-Za-z ]+$/.test(name)) this.errors.name = 'Only letters and spaces allowed';
        else this.errors.name = '';
        break;

      case 'email':
        const email = this.formData.email.trim();
        if (!email) this.errors.email = 'Email is required';
        else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
          this.errors.email = 'Invalid email format';
        else this.errors.email = '';
        break;

      case 'password':
        const pw = this.formData.password;
        if (!pw) this.errors.password = 'Password is required';
        else if (pw.length < 8) this.errors.password = 'Password must be at least 8 characters';
        else this.errors.password = '';
        break;

      case 'confirmPassword':
        this.errors.confirmPassword = this.formData.password !== this.formData.confirmPassword ? 'Passwords do not match' : '';
        break;
    }
  }

  validateForm() {
    ['name','email','address','password','confirmPassword'].forEach(f => this.validateField(f));
    return Object.values(this.errors).every(e => e === '');
  }

  handleSubmit() {
    if (!this.validateForm()) return;

    this.loading = true;
    this.success = false;
    this.backendError = '';

    let firstName = this.formData.name.slice(0, this.formData.name.indexOf(" "));
    let lastName = this.formData.name.slice(this.formData.name.indexOf(" ") + 1);
    this.api.registerUser(firstName, lastName, 1, this.formData.email, this.formData.password)
      .then(() => {
        of(true).subscribe(() => {
        this.loading = false;
        this.success = true;
        this.router.navigate(['/login']);
      });
    })
      .catch(() => {alert("THERE IS AN ERROR REGISTERING THE USER");
         this.formData = {name:"", password:"",email:"", confirmPassword:""};
          this.loading=false;
        });
    /*this.api.registerUser(this.formData).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.router.navigate(['/layout']);
      },
      error: (err) => {
        this.loading = false;
        this.backendError = err?.message || 'Registration failed. Try again';
      }
    });*/
    // Fake successful login
      
  }
}

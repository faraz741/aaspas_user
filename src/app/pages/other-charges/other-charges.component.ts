import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { LocationService } from 'src/app/services/location.service';
import { SignalStateService } from 'src/app/services/signal-state.service';
import { StateService } from 'src/app/services/state.service';

@Component({
  selector: 'app-other-charges',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './other-charges.component.html',
  styleUrl: './other-charges.component.css'
})
export class OtherChargesComponent {
 
  constructor(
      private router: Router,
      private cdr: ChangeDetectorRef,
      private _apiService: ApiService,
      public locationService: LocationService,
      private activatedRoute: ActivatedRoute, private searchStateService: StateService, public signalService: SignalStateService
    ) {
  if(this.signalService.otherCharges().length == 0){
this.locationService.navigateBack();
    };

  }
  clearQueryParams() {
    this.signalService.searchContext.set(null);
 this.router.navigate(['/search'])
    

  };
}

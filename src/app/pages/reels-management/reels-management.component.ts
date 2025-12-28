import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { SwiperModule } from 'swiper/angular';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reels-management',
  standalone: true,
  imports: [SwiperModule, CommonModule],
  templateUrl: './reels-management.component.html',
  styleUrls: ['./reels-management.component.css'],
})
export class ReelsManagementComponent {
  allVideos: any[] = []; // List of all videos
  currentVideoIndex: number = 0; // Active video index
  activeVideoUrl: string | null = null; // URL of the currently active video
  isLoading: boolean = true; // Show/hide loader
  @ViewChild('swiperRef') swiper: any; // Reference to Swiper
  loadedShops: { [key: string]: boolean } = {};
  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const state = window.history.state;
    this.allVideos = state.videos || [];
    this.currentVideoIndex = state.currentIndex || 0;

    // Load the initial video
    this.loadVideo(this.currentVideoIndex);
    setTimeout(() => this.playCurrentVideo(), 100); 
  }

  /**
   * Loads the video at the given index and updates the active URL.
   */
  loadVideo(index: number): void {
    if (index < 0 || index >= this.allVideos.length) return;

    this.isLoading = true;
    this.activeVideoUrl = this.allVideos[index]?.videoUrl || null;
    this.currentVideoIndex = index;

  
    // Simulate a delay for loading
    setTimeout(() => {
      this.isLoading = false; // Hide loader after the video loads
    }, 300); // Adjust as needed
    this.cdr.detectChanges(); // Trigger UI update
  }

  /**
   * Preloads the next video for smooth transitions.
   */
  preloadNextVideo(index: number): void {
    if (index + 1 < this.allVideos.length) {
      const nextVideo = document.createElement('video');
      nextVideo.src = this.allVideos[index + 1]?.videoUrl;
      nextVideo.preload = 'auto';
      nextVideo.load();
    }
  }

  onVideoPlaying(): void {
    // Video has started playing
  
    this.isLoading = false;
    this.cdr.detectChanges();  // Hide the loader when the video starts playing
  };
  
  /**
   * Handles Swiper slide changes to load the correct video.
   */
  onSlideChange(event: any): void {
    const activeIndex = event[0].activeIndex;

     this.currentVideoIndex = activeIndex;
      this.loadVideo(activeIndex);
      this.preloadNextVideo(activeIndex); // Preload the next video
      this.playCurrentVideo(); 
    
  };

  onShopImageLoad(shopId: string): void {
    this.loadedShops[shopId] = true; // Mark the shop image as loaded
  };

  shopClick(shop: any) {
    // this._apiService.setShop(shop)
    const formattedShopName = shop.shopName
      .toLowerCase()
      .replace(/&/g, 'and') // Replace '&' with 'and'
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with a single hyphen
      .replace(/^-+|-+$/g, '');
    this.router.navigate([`/details`, formattedShopName, shop.shopId]);
  };

  /**
   * Ensures only the current video is played.
   */
  // playCurrentVideo(): void {
 
  //   const activeSlide = document.querySelector('.swiper-slide-active');
  //   const videoElement = activeSlide?.querySelector('.video-element') as HTMLVideoElement;
  
  //   if (!videoElement || !videoElement.src) {
  //     console.warn("No video element or source available");
  //     return;
  //   }
  
    
  //   const allVideos = document.querySelectorAll('.video-element') as NodeListOf<HTMLVideoElement>;
  //   allVideos.forEach((video) => {
  //     if (video !== videoElement) {
  //       console.log("Pausing other videos");
  //       video.pause();
  //       video.removeAttribute('src'); 
  //       video.load(); 
  //     }
  //   });
  
    
  //   if (videoElement.readyState < 3) {
  //     console.warn("Video not ready to play");
  //     videoElement.load(); 
  //     return;
  //   }
  
  //   console.log("Attempting to play video for index:", this.currentVideoIndex);
  
   
  //   videoElement
  //     .play()
  //     .then(() => {
  //       console.log("Video is playing");
  //     })
  //     .catch((error) => {
  //       console.warn(`Error playing video: ${error.message}`);
  //     });
  // }
  playCurrentVideo(): void {
    const videoElements = document.querySelectorAll('.video-element') as NodeListOf<HTMLVideoElement>;
  
    videoElements.forEach((video, index) => {
      if (index === this.currentVideoIndex) {
        video.play().catch((error) => console.warn(`Error playing video: ${error.message}`)

      );
      } else {
      
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    });
  }
  /**
   * Handles video errors gracefully.
   */
  handleVideoError(event: any): void {

    this.isLoading = false; // Hide loader
  }

  /**
   * Navigates back to the home component.
   */
  goBack(): void {
    this.router.navigate(['/']);
    this.stopAllVideos(); // Stop all videos
  };

  ngOnDestroy(): void {
    this.stopAllVideos(); // Stop all videos
  }
  
  stopAllVideos(): void {
    const container = document.querySelector('.video-player-container');
 
    if (!container) return;
  
    const allVideos = container.querySelectorAll('.video-element') as NodeListOf<HTMLVideoElement>;


    allVideos.forEach((video) => {
      video.pause();
      video.removeAttribute('src'); // Unload video
      video.load(); // Release memory
    });
  }
}
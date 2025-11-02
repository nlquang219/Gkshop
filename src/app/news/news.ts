import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-news',
  imports: [FormsModule, RouterModule, DatePipe],
  templateUrl: './news.html',
  styleUrl: './news.css'
})
export class News implements OnInit {
  searchTerm = '';
  newsList = [
    {
    id: 1,
    title: 'MacBook Pro M3 Max 2025 ra mắt: Hiệu năng vượt xa mong đợi',
    excerpt: 'Apple chính thức giới thiệu MacBook Pro M3 Max với GPU 40 lõi, pin 22 giờ và màn Mini-LED cực sáng...',
    image: 'image/news-macbookm3.jpg',
    category: 'Công nghệ',
    date: new Date('2025-10-15'),
    views: 1524,
    externalUrl: 'https://vnexpress.net/macbook-pro-m3-max-2025-hieu-nang-vuot-mong-doi-4839651.html'
  },
  {
    id: 2,
    title: 'Khuyến mãi tháng 10: Giảm 25% laptop gaming ASUS & MSI',
    excerpt: 'Chỉ trong tháng 10, GKSTORE giảm giá lớn cho dòng laptop gaming từ ASUS, MSI và Acer Nitro...',
    image: 'image/news-gaming-sale.jpg',
    category: 'Khuyến mãi',
    date: new Date('2025-10-10'),
    views: 1043,
    externalUrl: 'https://gearvn.com/blogs/tin-khuyen-mai/khuyen-mai-laptop-gaming-thang-10'
  },
  {
    id: 3,
    title: 'So sánh MacBook Air M3 và Dell XPS 13 2025: Ai là vua hiệu năng mỏng nhẹ?',
    excerpt: 'Cả hai đều hướng tới người dùng di động — nhưng liệu Apple hay Dell đang làm tốt hơn?...',
    image: 'image/news-xps-vs-mac.jpg',
    category: 'Đánh giá',
    date: new Date('2025-10-05'),
    views: 1987,
    externalUrl: 'https://cellphones.com.vn/sforum/so-sanh-macbook-air-m3-va-dell-xps-13-2025'
  },
  {
    id: 4,
    title: 'Acer Predator Helios 18 2025: Laptop gaming “quái vật” RTX 5090',
    excerpt: 'Acer ra mắt Helios 18 mới với card đồ họa RTX 5090, RAM DDR5 64GB và tản nhiệt kim loại lỏng...',
    image: 'image/news-helios18.png',
    category: 'Công nghệ',
    date: new Date('2025-10-18'),
    views: 1734,
    externalUrl: 'https://www.thegioididong.com/tin-tuc/acer-predator-helios-18-2025-ra-mat-1426201'
  },
  {
    id: 5,
    title: 'Top 5 laptop văn phòng đáng mua nhất 2025 dưới 20 triệu đồng',
    excerpt: 'Gợi ý những mẫu laptop mỏng nhẹ, pin trâu, hiệu năng ổn định cho dân văn phòng và sinh viên...',
    image: 'image/news-top5.webp',
    category: 'Tư vấn mua hàng',
    date: new Date('2025-10-12'),
    views: 1288,
    externalUrl: 'https://fptshop.com.vn/tin-tuc/tin-moi/top-laptop-duoi-20-trieu-nen-mua-2025-188492'
  },
  {
    id: 6,
    title: 'Lenovo Legion 9i Gen 10 chính thức ra mắt: Mạnh nhất từ trước đến nay',
    excerpt: 'Lenovo giới thiệu Legion 9i Gen 10 với CPU Intel Core Ultra 9, GPU RTX 5080 và tản nhiệt hybrid siêu mát...',
    image: 'image/news-legion9i.jpg',
    category: 'Tin nóng',
    date: new Date('2025-10-20'),
    views: 2942,
    externalUrl: 'https://genk.vn/lenovo-legion-9i-gen-10-ra-mat-2025-2025102014523123.chn'
  }
  ];

  filteredNews: any[] = [];

  ngOnInit() {
    this.filteredNews = [...this.newsList];
  }

  searchNews() {
    if (!this.searchTerm.trim()) {
      this.filteredNews = [...this.newsList];
      return;
    }
    this.filteredNews = this.newsList.filter(news =>
      news.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      news.excerpt.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
}

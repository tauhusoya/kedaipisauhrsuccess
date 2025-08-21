# Kedai Pisau HR Success

A comprehensive inventory management system built with Laravel and React, designed for managing items, stock, and user operations.

## Features

- **User Management**: Admin and staff role-based access control
- **Item Management**: Complete CRUD operations for products with brand, model, and color categorization
- **Stock Management**: Stock in/out operations, batch tracking, and aging reports
- **Image Management**: Cloudflare R2 integration for item pictures
- **Database**: Google Cloud SQL integration
- **Modern UI**: Responsive design with dark mode support

## Requirements

- PHP 8.1+
- Node.js 18+
- Composer
- MySQL 8.0+
- Redis (for caching and sessions)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/kedaipisauhrsuccess.git
   cd kedaipisauhrsuccess
   ```

2. **Install PHP dependencies**
   ```bash
   composer install --optimize-autoloader --no-dev
   ```

3. **Install Node.js dependencies**
   ```bash
   npm install
   ```

4. **Environment setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Configure environment variables**
   - Update database credentials
   - Set Cloudflare R2 configuration
   - Configure mail settings
   - Set production URL

6. **Build assets**
   ```bash
   npm run build
   ```

7. **Run migrations**
   ```bash
   php artisan migrate
   ```

8. **Create storage link**
   ```bash
   php artisan storage:link
   ```

## Production Deployment

### Environment Configuration
- Set `APP_ENV=production`
- Set `APP_DEBUG=false`
- Set `APP_URL` to your production domain
- Configure SSL certificates for Google Cloud SQL
- Set proper mail configuration

### Performance Optimization
- Enable Redis for caching and sessions
- Use production database connection
- Optimize Composer autoloader
- Build and minify frontend assets

### Security
- Enable SSL verification for database connections
- Use strong passwords and API keys
- Configure proper file permissions
- Enable HTTPS

## Database Setup

This application uses Google Cloud SQL. Ensure you have:
- Google Cloud SQL instance running
- Database user with proper permissions
- Network access configured
- SSL certificates (recommended)

## File Storage

Images are stored using Cloudflare R2:
- Configure R2 credentials in `.env`
- Set proper bucket permissions
- Configure CORS if needed

## Support

For support and questions, please contact the development team.

## License

This project is proprietary software. All rights reserved.

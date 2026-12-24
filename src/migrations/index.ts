import * as migration_20261207_071349_initial from './20261207_071349_initial';
import * as migration_20261207_071846_user_roles from './20261207_071846_user_roles';
import * as migration_20261207_084318_media_sizes from './20261207_084318_media_sizes';
import * as migration_20261207_084752_single_admin_role from './20261207_084752_single_admin_role';
import * as migration_20261207_085125_categories_and_brands from './20261207_085125_categories_and_brands';
import * as migration_20261207_090958_products from './20261207_090958_products';
import * as migration_20261207_091527_site_settings from './20261207_091527_site_settings';
import * as migration_20261207_092315_access_and_seo from './20261207_092315_access_and_seo';
import * as migration_20261207_094232_enquiries from './20261207_094232_enquiries';
import * as migration_20261207_100847_enquiry_rate_limits from './20261207_100847_enquiry_rate_limits';
import * as migration_20261209_053034_site_content_banners from './20261209_053034_site_content_banners';
import * as migration_20261210_041725_site_content_sections from './20261210_041725_site_content_sections';
import * as migration_20261210_054141_site_settings_show_price_tag from './20261210_054141_site_settings_show_price_tag';
import * as migration_20261211_092815_add_customers from './20261211_092815_add_customers';
import * as migration_20261215_062342_add_activity_logs from './20261215_062342_add_activity_logs';
import * as migration_20261215_073457_add_user_roles from './20261215_073457_add_user_roles';
import * as migration_20261218_092155_add_size_in_stock from './20261218_092155_add_size_in_stock';
import * as migration_20261224_090558_restore_seo_fields from './20261224_090558_restore_seo_fields';

export const migrations = [
  {
    up: migration_20261207_071349_initial.up,
    down: migration_20261207_071349_initial.down,
    name: '20261207_071349_initial',
  },
  {
    up: migration_20261207_071846_user_roles.up,
    down: migration_20261207_071846_user_roles.down,
    name: '20261207_071846_user_roles',
  },
  {
    up: migration_20261207_084318_media_sizes.up,
    down: migration_20261207_084318_media_sizes.down,
    name: '20261207_084318_media_sizes',
  },
  {
    up: migration_20261207_084752_single_admin_role.up,
    down: migration_20261207_084752_single_admin_role.down,
    name: '20261207_084752_single_admin_role',
  },
  {
    up: migration_20261207_085125_categories_and_brands.up,
    down: migration_20261207_085125_categories_and_brands.down,
    name: '20261207_085125_categories_and_brands',
  },
  {
    up: migration_20261207_090958_products.up,
    down: migration_20261207_090958_products.down,
    name: '20261207_090958_products',
  },
  {
    up: migration_20261207_091527_site_settings.up,
    down: migration_20261207_091527_site_settings.down,
    name: '20261207_091527_site_settings',
  },
  {
    up: migration_20261207_092315_access_and_seo.up,
    down: migration_20261207_092315_access_and_seo.down,
    name: '20261207_092315_access_and_seo',
  },
  {
    up: migration_20261207_094232_enquiries.up,
    down: migration_20261207_094232_enquiries.down,
    name: '20261207_094232_enquiries',
  },
  {
    up: migration_20261207_100847_enquiry_rate_limits.up,
    down: migration_20261207_100847_enquiry_rate_limits.down,
    name: '20261207_100847_enquiry_rate_limits',
  },
  {
    up: migration_20261209_053034_site_content_banners.up,
    down: migration_20261209_053034_site_content_banners.down,
    name: '20261209_053034_site_content_banners',
  },
  {
    up: migration_20261210_041725_site_content_sections.up,
    down: migration_20261210_041725_site_content_sections.down,
    name: '20261210_041725_site_content_sections',
  },
  {
    up: migration_20261210_054141_site_settings_show_price_tag.up,
    down: migration_20261210_054141_site_settings_show_price_tag.down,
    name: '20261210_054141_site_settings_show_price_tag',
  },
  {
    up: migration_20261211_092815_add_customers.up,
    down: migration_20261211_092815_add_customers.down,
    name: '20261211_092815_add_customers',
  },
  {
    up: migration_20261215_062342_add_activity_logs.up,
    down: migration_20261215_062342_add_activity_logs.down,
    name: '20261215_062342_add_activity_logs',
  },
  {
    up: migration_20261215_073457_add_user_roles.up,
    down: migration_20261215_073457_add_user_roles.down,
    name: '20261215_073457_add_user_roles',
  },
  {
    up: migration_20261218_092155_add_size_in_stock.up,
    down: migration_20261218_092155_add_size_in_stock.down,
    name: '20261218_092155_add_size_in_stock',
  },
  {
    up: migration_20261224_090558_restore_seo_fields.up,
    down: migration_20261224_090558_restore_seo_fields.down,
    name: '20261224_090558_restore_seo_fields'
  },
];

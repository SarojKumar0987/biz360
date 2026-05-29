<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AdminUser;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = AdminUser::where('email', 'admin@gmail.com')->first();

        $twoFaEnabled = AdminUser::TWO_FA_ENABLED;

        if ($admin) {
            $admin->update([
                'name'           => 'Super Admin',
                'phone'          => '8168073661',
                'is_enabled_2fa' => $twoFaEnabled,
                'designation'    => 'System Admin',
                'user_role'      => 'super_admin',
                'department'     => 'Management',
                'status'         => 'active',
            ]);
        } else {
            AdminUser::create([
                'name'           => 'Super Admin',
                'email'          => 'admin@gmail.com',
                'phone'          => '8168073661',
                'password'       => Hash::make('Admin@123'),
                'pin_hash'       => Hash::make('202020'),
                'is_enabled_2fa' => $twoFaEnabled,
                'designation'    => 'System Admin',
                'user_role'      => 'super_admin',
                'department'     => 'Management',
                'status'         => 'active',
            ]);
        }
    }
}

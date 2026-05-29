<?php

use App\Http\Controllers\Api\UserDashboard\EasebuzzController;

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Auth\OtpRequestController;
use App\Http\Controllers\Api\UserDashboard\AggregatedController;
use App\Http\Controllers\Api\UserDashboard\BusinessUserController;
use App\Http\Controllers\Api\Admin\AdminController;
use App\Http\Controllers\Api\BharatConnect\BharatConnectController;
use App\Http\Controllers\Api\BharatConnect\BharatConnectInvoiceController;
use App\Http\Controllers\Api\UserDashboard\InvoicePreferenceController;
use App\Http\Controllers\Api\UserDashboard\CustomerController;
use App\Http\Controllers\Api\AdminDashboard\ProgramController;
use App\Http\Controllers\Api\CommonDashboard\UserCustomerController;
use App\Http\Controllers\Api\UserDashboard\UserCustomerSearchController;
use App\Http\Controllers\Api\CommonDashboard\PurchaseInvoiceController;
use App\Http\Controllers\Api\UserDashboard\NotificationController;
use App\Http\Controllers\Api\UserDashboard\ManualPaymentController;
use App\Http\Controllers\Api\UserDashboard\QuotationController;
use App\Http\Controllers\Api\UserDashboard\PurchaseorderController;
use App\Http\Controllers\Api\AdminDashboard\AdminFinancingController;
use App\Http\Controllers\Api\UserDashboard\UserFinancingController;
use App\Http\Controllers\Api\UserDashboard\ProgramUser;
use App\Http\Controllers\Api\CommonDashboard\LenderController;
use App\Http\Controllers\Api\UserDashboard\InvoiceLogisticsController;
use App\Http\Controllers\Api\PublicUser\ProgramPublicController;
use App\Http\Controllers\Api\PublicUser\PublicController;
use App\Http\Controllers\Api\PublicUser\PublicIndustryController;
use App\Http\Controllers\Api\PublicUser\InquiryController;
use App\Http\Controllers\Api\UserDashboard\PurchaseOrderRequestController;
use App\Http\Controllers\Api\AdminDashboard\IndustryController;
use App\Http\Controllers\Api\AdminDashboard\ProductCatalogController;
use App\Http\Controllers\Api\AdminDashboard\ProductsCatalogAdmin;
use App\Http\Controllers\Api\UserDashboard\ProductsCatlog;
use App\Http\Controllers\Api\CommonDashboard\BusinessReviewController;
use App\Http\Controllers\Api\AdminDashboard\ProductCategoryController as AdminCategoryController;
use App\Http\Controllers\Api\UserDashboard\UserCategoryController;
use App\Http\Controllers\Api\PublicUser\PublicCategoryController;
use App\Http\Controllers\Api\AdminDashboard\ProductSubcategoryController as AdminSubcategoryController;
use App\Http\Controllers\Api\UserDashboard\UserSubcategoryController;
use App\Http\Controllers\Api\PublicUser\PublicSubcategoryController;
use App\Http\Controllers\Api\CommonDashboard\ReviewController;
use App\Http\Controllers\Api\AdminDashboard\AdminBusinessProfileController;
use App\Http\Controllers\Api\AdminDashboard\ProductCategoryController;
use App\Http\Controllers\Api\AdminDashboard\ProductSubcategoryController;
use App\Http\Controllers\Api\CommonDashboard\ProductReviewController;

Route::post('/inquiry', [InquiryController::class, 'store']);
Route::post('user/payment/easebuzz/webhook', [EasebuzzController::class, 'webhook']);
// Route::get('/user/payment/status/{txnid}', [EasebuzzController::class,'paymentStatus']);
Route::post('/user/payment/easebuzz/response', [EasebuzzController::class, 'response']);
// Callback route for Aggregated Account (AA) - No Middleware
Route::post('/get_aa_callback', [AggregatedController::class, 'handleAACallbackFull']);
// Refresh Token
Route::post('/refresh-token', [OtpRequestController::class, 'refreshToken']);
// Bharat Connect Webhook
// Route::post('/bhart-connect', [BharatConnectController::class, 'handleWebhook']);
Route::get('industries/list/{industry_id?}', [PublicIndustryController::class, 'listOrShow']);
Route::get('categories/list/{category_id?}', [PublicCategoryController::class, 'listOrShow']);
Route::get('subcategories/list/{subcategory_id?}', [PublicSubcategoryController::class, 'listOrShow']);

Route::get('/product_catalog', [ProductCatalogController::class, 'index']);
Route::get('/productlisting', [PublicController::class, 'productListing']);
Route::get('/profiledetails/{business_id}', [PublicController::class, 'profileDetails']);
Route::get('/product_reviews', [ProductReviewController::class, 'index']);
Route::get('/business_reviews', [BusinessReviewController::class, 'index']);

Route::prefix('public/programs')->group(function () {

    // Fetches a paginated list of all public programs for the marketplace directory
    Route::get('/list', [ProgramPublicController::class, 'publicListPrograms']);

    // Retrieves full program details via code, supporting private access with a token
    Route::get('/details/{code}', [ProgramPublicController::class, 'getPublicProgramDetails']);

    // Returns a list of schemes or a single scheme object if a scheme_id is provided
    Route::get('/schemes', [ProgramPublicController::class, 'publicListSchemes']);

    // Returns a list of campaigns or a single campaign object if a campaign_id is provided
    Route::get('/campaigns', [ProgramPublicController::class, 'publicListCampaigns']);
});

// Route::post('/bhart-business-onboard', [BharatConnectController::class, 'BusinessOnBoard']);

// User Routes
Route::prefix('user')->group(function () {
    Route::post('/send-otp', [OtpRequestController::class, 'userSendOtp']);
    Route::post('/verify-otp', [OtpRequestController::class, 'userVerifyOtp']);
    // Protected Business Routes (Requires OTP Verification)
    Route::middleware('otp')->group(function () {
        Route::get('products/{id}', [ProductCatalogController::class, 'show']);
        // Business Routes
        Route::prefix('business')->group(function () {
            // Business User Management
            Route::post('/profile/{userId}', [BusinessUserController::class, 'updateBusinessUser']);
            Route::post('/email_otp/{userId}', [BusinessUserController::class, 'sendBusinessUserOtp']);
            Route::post('/email_verify_otp/{userId}', [BusinessUserController::class, 'verifyBusinessUserOtp']);
            Route::get('/profile_all_details/{userId}', [BusinessUserController::class, 'getUserDetails']);
            Route::post('/profile_skip/{userId}', [BusinessUserController::class, 'BusinessUserSkip']);
            // GST & Business Profile Management
            Route::post('/gst_verify', [BusinessUserController::class, 'verifyAndStoreGst']);
            Route::get('/data_gst/{gstin}', [BusinessUserController::class, 'verifyAndGetApi']);
            Route::post('/store_profile', [BusinessUserController::class, 'createBusinessProfile']);
            Route::get('/data_profile/{businessId}', [BusinessUserController::class, 'getBusinessProfile']);
            Route::get('/all_profile', [BusinessUserController::class, 'BusinessProfileGetall']);
            Route::post('/industry_profile/{businessId}', [BusinessUserController::class, 'industryBusinessProfile']);
            // Aggregated Account (AA) Related
            Route::get('/aa_institutions', [AggregatedController::class, 'getInstitutions']);
            Route::post('/aa_generate_url/{businessId}', [AggregatedController::class, 'generateAADataUrl']);
            Route::post('/aa_status/{businessId}', [AggregatedController::class, 'checkAAStatus']);
            Route::get('/report/{businessId}', [AggregatedController::class, 'getAAReportsByBusiness']);
            Route::get('/get_callback/{businessId}', [AggregatedController::class, 'viewAACallbackFields']);
            Route::post('/verify_account/{businessId}', [AggregatedController::class, 'matchAndVerifyAccountSingle']);
            Route::get('/get_bank/{businessId}', [AggregatedController::class, 'getBankVerification']);
            // Business Proofs & Security
            Route::post('/update_proofs/{businessId}', [AggregatedController::class, 'updateBusinessProofs']);
            Route::post('/update_2fa_status/{businessId}', [BusinessUserController::class, 'updateTwoFactorStatus']);
        });

        Route::prefix('categories')->group(function () {
            Route::get('/list', [UserCategoryController::class, 'listActive']);
            Route::post('/create', [UserCategoryController::class, 'store']);
        });
        Route::prefix('subcategories')->group(function () {
            Route::get('/list', [UserSubcategoryController::class, 'listActive']);
            Route::post('/create', [UserSubcategoryController::class, 'store']);
        });
        // Protected Invoice Preference Routes (Requires OTP Verification)
        Route::prefix('invoice')->group(function () {
            Route::post('/preference_create/{businessId}', [InvoicePreferenceController::class, 'store']);
            Route::get('/preference_single/{businessId}', [InvoicePreferenceController::class, 'show']);
            Route::put('/preference_update/{businessId}', [InvoicePreferenceController::class, 'update']);
            Route::get('/master_hsn_sac', [InvoicePreferenceController::class, 'getMasterHsnSac']);
            Route::get('/master_state', [InvoicePreferenceController::class, 'getMasterStates']);

            Route::post('/create-seller', [PurchaseInvoiceController::class, 'store']);
            Route::get('/draft', [PurchaseInvoiceController::class, 'draftList']);
            Route::get('/draft/{purchase_invoice_id}', [PurchaseInvoiceController::class, 'draftById']);
            Route::post('/draft/add-item', [PurchaseInvoiceController::class, 'storeItems']);
            Route::post('/purchase-items/{id}/update', [PurchaseInvoiceController::class, 'updateItem']);
            Route::delete('/delete-purchase-items/{id}', [PurchaseInvoiceController::class, 'deleteItem']);
            Route::get('/listing', [PurchaseInvoiceController::class, 'listing']);
            Route::post('/search-suppliers', [PurchaseInvoiceController::class, 'searchSuppliers']);
            Route::get('/get_items/{purchase_invoice_id}', [PurchaseInvoiceController::class, 'getInvoiceItems']);
            Route::get('/get_item', [PurchaseInvoiceController::class, 'getAllItems']);
            Route::get('/get_invoices/{purchase_invoice_id}', [PurchaseInvoiceController::class, 'getById']);
            Route::delete('/delete/{purchase_invoice_id}', [PurchaseInvoiceController::class, 'deleteInvoice']);
            Route::get('/life_cycle/{purchase_invoice_id}', [PurchaseInvoiceController::class, 'getPurchaseInvoiceLifecycle']);
            //add logistics details
            Route::post('/add-logistics', [InvoiceLogisticsController::class, 'store']);
            Route::put('/update-logistics', [InvoiceLogisticsController::class, 'update']);
            Route::get('/logistics-details/{invoice_id}', [InvoiceLogisticsController::class, 'show']);
        });

        // Customer Draft
        Route::prefix('customer')->group(function () {
            Route::post('/create_customer/{businessId}', [CustomerController::class, 'createCustomer']);
            Route::get('all/{businessId}', [CustomerController::class, 'getAllInvoices']);
            Route::post('/create_draft/{businessId}', [CustomerController::class, 'createDraft']);
            Route::get('/get_draft/{businessId}/{invoiceId}', [CustomerController::class, 'getDraft']);
            Route::post('/create_update/{businessId}', [CustomerController::class, 'customerCreateUpdate']);
            Route::post('/new_address/{businessId}/{customerId}', [CustomerController::class, 'createCustomerAddress']);
            Route::delete('/cancel_draft/{businessId}/{invoiceId}', [CustomerController::class, 'cancelDraft']);
            Route::post('/create_items/{businessId}/{invoiceId}', [CustomerController::class, 'CreateInvoiceItem']);
            Route::get('/get_items/{businessId}/{invoiceId}', [CustomerController::class, 'getInvoiceIteming']);
            Route::delete('/removes_items/{businessId}/{invoiceItemId}', [CustomerController::class, 'removeItem']);
            Route::put('/update_invoice/{businessId}/{invoiceId}', [CustomerController::class, 'updateSalesInvoice']);
            Route::post('/publish_draft/{businessId}/{invoiceId}', [CustomerController::class, 'draftPublish']);
            Route::post('/revert/{businessId}/{invoiceId}', [CustomerController::class, 'revertToDraft']);
            Route::get('/inventory_search/{businessId}', [CustomerController::class, 'searchInventory']);
            Route::get('/life_cycle/{businessId}/{invoiceId}', [CustomerController::class, 'getInvoiceLifecycle']);

            // new customer search routes with multiple fallbacks
            Route::post('/search-new', [UserCustomerSearchController::class, 'searchNewCustomer']);
            Route::post('/search-existing', [UserCustomerSearchController::class, 'searchExistingCustomer']);
        });

        Route::get('/lenders/list', [LenderController::class, 'index']);
        // USER FINANCING ROUTES (Internal & External)
        Route::prefix('financing')->group(function () {

            // Fixed: Added the missing slash before {businessId?}
            Route::get('/request_list/{businessId?}', [UserFinancingController::class, 'index']);

            Route::post('/internal_request', [UserFinancingController::class, 'raiseInternalRequest']);
            Route::put('/edit_internal/{requestId}', [UserFinancingController::class, 'editInternalRequest']);
            Route::post('/cancel_request', [UserFinancingController::class, 'cancelRequest']);

            Route::post('/mark_external', [UserFinancingController::class, 'markExternalFinanced']);
            Route::get('/mark_external_list/{businessId?}', [UserFinancingController::class, 'indexExternalFinanced']);
            Route::post('/cancel_external', [UserFinancingController::class, 'cancelExternalFinanced']);
            Route::put('/edit_external/{externalId}', [UserFinancingController::class, 'editExternalRequest']);
        });

        Route::prefix('bharat_connect')->group(function () {
            Route::post('/business_onboard', [BharatConnectController::class, 'BusinessOnBoard']);
            Route::get('/bharat_onboard_url/{businessId}', [BharatConnectController::class, 'bharatOnboardUrl']);
            Route::post('/bharat_sync/{businessId}', [BharatConnectController::class, 'syncBharatConnectToBusiness']);
            Route::post('/map_business/{businessId}', [BharatConnectController::class, 'BusinessMapCustomer']);
            Route::get('/retrieve_address/{businessId}', [BharatConnectController::class, 'retrieveCustomerAddresses']);
            Route::post('/add_address/{businessId}', [BharatConnectController::class, 'CustomerAddAddress']);
            Route::get('/uqcs_master/{businessId}', [BharatConnectInvoiceController::class, 'getUqcsMaster']);
            Route::post('/inventory/{businessId}', [BharatConnectInvoiceController::class, 'createInventory']);
            Route::post('/easebuzz_invoice/{businessId}', [BharatConnectInvoiceController::class, 'createEasebuzzInvoice']);
            Route::put('/invoice_update/{businessId}', [BharatConnectInvoiceController::class, 'updateEasebuzzInvoice']);
            Route::post('/confirm_purchase/{businessId}/{id}', [BharatConnectInvoiceController::class, 'confirmPurchase']);
        });

        Route::prefix('get_details')->group(function () {
            Route::get('/invoice/{business_id}', [UserCustomerController::class, 'getInvoicePreference']);
            Route::get('/programs/{business_id}', [UserCustomerController::class, 'getPrograms']);
            Route::post('/search_customer/{business_id}', [UserCustomerController::class, 'searchCustomer']);
            Route::post('/exiting_search/{business_id}', [UserCustomerController::class, 'globalSearchCustomer']);
        });

        Route::prefix('notifications')->group(function () {
            Route::post('/send', [NotificationController::class, 'send']);
            Route::post('/get_notification', [NotificationController::class, 'getInvoiceDetails']);
            Route::post('/mark_read', [NotificationController::class, 'updateStatus']);
            Route::get('/get_notifications/{business_id}', [NotificationController::class, 'getNotifications']);
        });

        Route::prefix('payment')->group(function () {
            Route::post('/easebuzz/initiate', [EasebuzzController::class, 'initiate']);
            Route::post('/easebuzz/success', [EasebuzzController::class, 'success'])->name('easebuzz.success');
            Route::post('/easebuzz/failure', [EasebuzzController::class, 'failure'])->name('easebuzz.failure');
            Route::get('/easebuzz/paymentmethods', [EasebuzzController::class, 'paymentmethods']);
            Route::post('/mannual/create_request', [ManualPaymentController::class, 'createRequest']);
            Route::post('/mannual/get_payment_status', [ManualPaymentController::class, 'getPaymentRequests']);
            Route::post('payment-request/{requestId}/reject', [ManualPaymentController::class, 'rejectPaymentRequest']);
            Route::post('/record_manual_payment', [ManualPaymentController::class, 'recordManualPayment']);
            Route::post('/receipts',             [ManualPaymentController::class, 'listReceipts']);
            Route::get('/receipts/{receiptId}', [ManualPaymentController::class, 'getReceipt']);
            Route::post('/payments',             [ManualPaymentController::class, 'listPayments']);
            Route::get('/payments/{paymentId}', [ManualPaymentController::class, 'getPayment']);
            Route::post('/payment-request-accepted', [ManualPaymentController::class, 'handlePaymentRequest']);
            Route::post('/recordPayment', [ManualPaymentController::class, 'recordSellerPayment']);
            Route::post('/payment-request-cancel', [ManualPaymentController::class, 'cancelPaymentRequest']);
            Route::post('/single-payment-details', [ManualPaymentController::class, 'getbyidPaymentdetails']);
        });

        Route::prefix('quotations')->group(function () {
            Route::post('/create', [QuotationController::class, 'createQuotation']);
            Route::post('/add-item', [QuotationController::class, 'addQuotationItem']);
            Route::post('/all', [QuotationController::class, 'getDraftQuotations']);
            Route::post('/{quotationId}', [QuotationController::class, 'getQuotationById']);
            Route::delete('/delete/{quotationId}', [QuotationController::class, 'deleteQuotation']);
            Route::post('/get_items/{quotationId}', [QuotationController::class, 'getQuotationItems']);
            Route::get('/get_lifecycle/{quotationId}', [QuotationController::class, 'getQuotationlifecycle']);
            Route::post('/saveQuotationDraft/{quotationId}', [QuotationController::class, 'draftQuotations']);
            Route::post('/publishQuotation/{quotationId}', [QuotationController::class, 'publishQuotation']);
            Route::get('/payment-terms/{businessId}', [QuotationController::class, 'getPaymentTerms']);
            Route::post('/revert/{quotationId}', [QuotationController::class, 'revertToDraft']);
        });

        Route::prefix('bid')->group(function () {
            Route::get('/list/{buyer_business_id?}', [QuotationController::class, 'index']);
            Route::post('/reject', [PurchaseorderController::class, 'rejectQuotation']);
            Route::post('/accept', [PurchaseorderController::class, 'acceptQuotation']);
        });


        Route::prefix('purchase-orders')->group(function () {
            Route::post('/send-notification', [PurchaseorderController::class, 'send']);
            Route::get('/list/{buyer_business_id?}', [PurchaseorderController::class, 'index']);
            Route::post('/send', [PurchaseorderController::class, 'sendQuotation']);
            Route::post('/negotiate', [PurchaseorderController::class, 'negotiateQuotation']);
            Route::post('/revert', [PurchaseorderController::class, 'revertToDraft']);
            Route::post('/store', [PurchaseOrderRequestController::class, 'storePurchaseOrder']);
            Route::put('/{id}', [PurchaseOrderRequestController::class, 'update']);
            Route::post('/publish', [PurchaseOrderRequestController::class, 'publishPurchaseOrder']);
            Route::post('/save-draft', [PurchaseOrderRequestController::class, 'saveDraft']);
            Route::post('/reopen/{purchaseOrderId}', [PurchaseOrderRequestController::class, 'reopen']);
            Route::post('/send/{purchaseOrderId}', [PurchaseOrderRequestController::class, 'sendPurchaseOrder']);
            Route::post('/{purchase_order_id}', [PurchaseorderController::class, 'getPurchaseOrderById']);
            Route::get('/life_cycle/{purchase_order_id}', [PurchaseorderController::class, 'getPurchaseOrderLifecycle']);
            Route::get('/purchase-order-items/{purchaseOrderId}', [PurchaseorderController::class, 'getPurchaseOrderItems']);
        });

        Route::prefix('pre-orders')->group(function () {
            Route::get('/list/{sellerBusinessId?}', [PurchaseOrderRequestController::class, 'preorderListing']);
            Route::post('/accept/{preOrderId}', [PurchaseOrderRequestController::class, 'acceptPreOrder']);
            Route::post('/reject/{preOrderId}', [PurchaseOrderRequestController::class, 'rejectPreOrder']);
            Route::post('/convert-to-invoice/{preOrderId}', [PurchaseOrderRequestController::class, 'convertToSalesInvoice']);
        });

        Route::prefix('program')->group(function () {
            //Route to check anchor role to a business  & get business profiles for program
            Route::get('/is_anchor/{business_id}', [ProgramUser::class, 'checkBusinessAnchorStatus']);
            Route::get('/business_profile/{business_id?}', [ProgramUser::class, 'getBusinessProfiles']);
            //Program management routes for users
            Route::get('all_details/{business_id}', [ProgramUser::class, 'index']);
            Route::post('/join_program', [ProgramUser::class, 'joinprogram']);
            Route::post('/update/{program_id}', [ProgramUser::class, 'updateProgram']);
            //Scheme and Campaign CRUD routes
            Route::post('/createschemeupdate', [ProgramUser::class, 'createProgramSchemes']);
            Route::get('/schemes/list/{program_id?}', [ProgramUser::class, 'listSchemes']);
            Route::post('/createcampaignupdate', [ProgramUser::class, 'createCampaignUpdate']);
            Route::get('/campaigns/list/{program_id?}', [ProgramUser::class, 'listCampaigns']);

            //membership management routes
            Route::get('/membership_details/{businessId}', [ProgramUser::class, 'programjoinBusinessDetails']);
            Route::put('/membership/approve', [ProgramUser::class, 'approveMembership']);
            Route::put('/membership/reject', [ProgramUser::class, 'rejectMembership']);
            Route::put('/leave_program', [ProgramUser::class, 'leaveProgram']);
            Route::put('/revoke_membership', [ProgramUser::class, 'leaveProgram']);
            //invite management routes
            Route::post('/invite_user', [ProgramUser::class, 'inviteProgram']);
            Route::get('/invite_list/{business_id}', [ProgramUser::class, 'inviteList']);
            Route::post('/invite/accept', [ProgramUser::class, 'acceptInvite']);
            Route::post('/invite/reject', [ProgramUser::class, 'rejectInvite']);

            Route::get('/schemes/list/{program_id?}', [ProgramUser::class, 'publicListSchemes']);
            Route::get('/campaigns/list/{program_id?}', [ProgramUser::class, 'publicListCampaigns']);
        });
        Route::prefix('product')->group(function () {
            Route::post('/productcreate', [ProductsCatlog::class, 'create']);
            Route::post('/createbusinessprofile', [ProductsCatlog::class, 'creatBusinessPage']);
            Route::get('/productlisting/{business_id}', [ProductsCatlog::class, 'productListing']);
            Route::get('/profiledetails/{business_id}', [ProductsCatlog::class, 'profileDetails']);
            Route::get('/profiledetailsonly/{business_id}', [ProductsCatlog::class, 'profiledetailsuser']);
            Route::get('/ProductDetails/{Product_id}', [ProductsCatlog::class, 'ProductDetails']);
        });

        Route::prefix('product_reviews')->group(function () {
            Route::post('/store_update', [ProductReviewController::class, 'storeUpdate']);
            Route::get('/view/{productreviewId}', [ProductReviewController::class, 'show']);
            Route::get('/seller', [ProductReviewController::class, 'sellerReviews']);
        });
        Route::prefix('business_reviews')->group(function () {
            Route::post('/store_update', [BusinessReviewController::class, 'storeUpdate']);
            Route::get('/view/{businessreviewId}', [BusinessReviewController::class, 'show']);
            Route::get('/seller', [BusinessReviewController::class, 'sellerReviews']);
        });
    });
});

// Admin Routes
Route::prefix('admin')->group(function () {
    Route::post('/send-otp', [OtpRequestController::class, 'adminSendOtp']);
    Route::post('/verify-otp', [OtpRequestController::class, 'adminVerifyOtp']);
    // Protected Admin Management Routes (Requires OTP Verification)
    Route::middleware('otp')->group(function () {

        // Admin User Management
        Route::prefix('management')->group(function () {
            Route::get('/index', [AdminController::class, 'index']);
            Route::post('/create', [AdminController::class, 'create']);
            Route::get('/single_show/{adminId}', [AdminController::class, 'show']);
            Route::put('/update/{adminId}', [AdminController::class, 'update']);
            Route::delete('/delete/{adminId}', [AdminController::class, 'destroy']);
        });
        // Admin Profile Management
        Route::prefix('profile')->group(function () {
            Route::get('/view_self/{adminId}', [AdminController::class, 'getProfile']);
            Route::put('/update_self/{adminId}', [AdminController::class, 'updateProfile']);
            Route::post('/email_otp/{adminId}', [AdminController::class, 'AdminsendOtp']);
            Route::post('/email_verify_otp/{adminId}', [AdminController::class, 'AdminverifyOtp']);
            Route::put('/2fa_status/{adminId}', [AdminController::class, 'TwoFactorStatus']);
        });
        Route::prefix('businesses')->group(function () {
            Route::get('/allprofile_details', [AdminController::class, 'getVerifiedBusinesses']);
            Route::get('/profile_single/{businessId}', [AdminController::class, 'getBusinessById']);
            Route::post('/verify_business/{businessId}', [AdminController::class, 'adminVerifyBusiness']);
        });
        Route::prefix('program')->group(function () {
            //fetch business profiles for program related operations
            Route::get('/business_profile/{business_id?}', [ProgramController::class, 'getBusinessProfiles']);
            //Program CRUD routes
            Route::post('/create', [ProgramController::class, 'create']);
            Route::post('/update/{program_id}', [ProgramController::class, 'update']);
            Route::get('all_details/{program_id?}', [ProgramController::class, 'index']);
            Route::delete('/delete/{program_id}', [ProgramController::class, 'destroy']);
            //Scheme and Campaign CRUD routes
            Route::post('/createschemeupdate', [ProgramController::class, 'createProgramSchemes']);
            Route::get('/schemes/list/{program_id?}', [ProgramController::class, 'listSchemes']);
            Route::delete('/deletescheme/{scheme_id}', [ProgramController::class, 'deleteScheme']);
            Route::post('/createcampaignupdate', [ProgramController::class, 'createCampaignUpdate']);
            Route::get('/campaigns/list/{program_id?}', [ProgramController::class, 'listCampaigns']);
            Route::delete('/deletecampaign/{campaign_id}', [ProgramController::class, 'deleteCampaign']);
            //invite routes
            Route::post('/invite_user', [ProgramController::class, 'inviteProgram']);
            Route::get('/invite_list/{program_id?}', [ProgramController::class, 'inviteList']);
            //membership routes
            Route::get('/membership_details/{program_id?}', [ProgramController::class, 'programMembershipList']);
            Route::put('/membership/approve/', [ProgramController::class, 'approveMembership']);
            Route::put('/membership/reject/', [ProgramController::class, 'rejectMembership']);
            Route::put('/revoke-membership', [ProgramController::class, 'revokeMembership']);
            // Creates new or updates if 'scheme_id' is in payload
        });
        Route::get('/lenders/list', [LenderController::class, 'index']);

        // ADMIN FINANCING ROUTES
        Route::prefix('financing')->group(function () {

            // Fixed: Added the missing slash before {businessId?}
            Route::get('/request_list/{businessId?}', [AdminFinancingController::class, 'index']);
            Route::post('/process', [AdminFinancingController::class, 'process']);
            Route::post('/approve', [AdminFinancingController::class, 'approve']);
            Route::post('/reject', [AdminFinancingController::class, 'reject']);
            Route::post('/disburse', [AdminFinancingController::class, 'disburse']);
            Route::get('/external_financed_list/{businessId?}', [AdminFinancingController::class, 'externalFinancedList']);
        });

        Route::prefix('invoice')->group(function () {
            Route::post('/preference_getall', [InvoicePreferenceController::class, 'index']);
            Route::get('/preference_single/{businessId}', [InvoicePreferenceController::class, 'show']);
        });
        Route::prefix('product')->group(function () {

            Route::get('/productlisting/{business_id}', [ProductsCatalogAdmin::class, 'productListing']);
            Route::post('/productcreate', [ProductsCatalogAdmin::class, 'create']);
            Route::get('/ProductDetails/{Product_id}', [ProductsCatalogAdmin::class, 'ProductDetails']);
        });

        Route::prefix('product_reviews')->group(function () {
            Route::put('/verify/{productreviewId}', [ProductReviewController::class, 'verify']);
            Route::get('/view/{productreviewId}', [ProductReviewController::class, 'show']);
        });

        Route::prefix('business_reviews')->group(function () {
            Route::put('/verify/{businessreviewId}', [BusinessReviewController::class, 'verify']);
            Route::get('/view/{businessreviewId}', [BusinessReviewController::class, 'show']);
        });

        Route::prefix('industries')->group(function () {
            Route::post('/upsert', [IndustryController::class, 'storeOrUpdate']);
            Route::get('/list/{industry_id?}', [IndustryController::class, 'listOrShow']);
            Route::delete('/delete/{industry_id}', [IndustryController::class, 'destroy']);
        });

        Route::prefix('categories')->group(function () {
            Route::get('/list/{category_id?}', [AdminCategoryController::class, 'listOrShow']);
            Route::post('/upsert', [AdminCategoryController::class, 'storeOrUpdate']);
            Route::delete('/delete/{category_id}', [AdminCategoryController::class, 'destroy']);
        });

        Route::prefix('subcategories')->group(function () {
            Route::get('/list/{subcategory_id?}', [AdminSubcategoryController::class, 'listOrShow']);
            Route::post('/upsert', [AdminSubcategoryController::class, 'storeOrUpdate']);
            Route::delete('/delete/{subcategory_id}', [AdminSubcategoryController::class, 'destroy']);
        });


        // Route::apiResource('/product_categories', ProductCategoryController::class)->only(['store', 'show', 'update', 'destroy']);
        // Route::apiResource('/product_subcategories', ProductSubcategoryController::class)->only(['store', 'show', 'update', 'destroy']);
        // ADMIN BUSINESS PROFILE ROUTES
        Route::prefix('business-profiles')->group(function () {
            Route::get('/business-users/search', [AdminBusinessProfileController::class, 'searchBusinessUsers']);
            Route::post('/upsert', [AdminBusinessProfileController::class, 'storeOrUpdate']);
            Route::match(['GET', 'POST'], '/list/{business_id?}', [
                AdminBusinessProfileController::class,
                'listOrShow'
            ]);
            Route::delete('/delete/{business_id}', [AdminBusinessProfileController::class, 'destroy']);
        });


        Route::apiResource('/product_categories', ProductCategoryController::class)->only(['store', 'show', 'update', 'destroy']);
        Route::apiResource('/product_subcategories', ProductSubcategoryController::class)->only(['store', 'show', 'update', 'destroy']);
        Route::apiResource('/product_catalog', ProductCatalogController::class)->only(['store', 'show', 'update', 'destroy']);
    });
});

import { combineReducers } from "@reduxjs/toolkit";
import aaGenerateUrlReducer from "./slices/aaGenerateUrlSlice";
import adminEmailVerifyReducer from "./slices/admin/adminEmailVerifySlice";
import adminProfileReducer from "./slices/admin/adminProfileSlice";
import adminReducer from "./slices/admin/adminSlice";
import businessProfileReducer from "./slices/admin/businessProfileSlice";
import programReducer from "./slices/admin/programSlice";
import authReducer from "./slices/authSlice";
import allBidReducer from "./slices/bidSlice";
import businessReportReducer from "./slices/businessReportSlice";
import callbackForStatusReducer from "./slices/callbackSlice";
import createInvoicePreferenceSliceReducer from "./slices/createInvoicePreferenceSlice";
import emailVerifyReducer from "./slices/emailVerifySlice";
import getAllInstitutionReducer from "./slices/getAllInstitutionSlice";
import getAllSalesInvoiceReducer from "./slices/getAllSalesInvoiceSlice";
import businessDataByBusinessIdSliceReducer from "./slices/getBusinessDataByBusinessIdSlice";
import getGSTProfileDataReducer from "./slices/getGSTProfileDataSlice";
import getInvoiceDraftReducer from "./slices/getInvoiceDraftSlice";
import getInvoicePreferanceReducer from "./slices/getInvoicePreferanceSlice";
import {
  default as getInvoicePreferanceSingleReducer,
  default as invoicePreferenceSingleSliceReducer,
} from "./slices/getInvoicePrefrenceSingleSlice";
import allStateReducer from "./slices/getMasterStateSlice";
import getPrimaryUserProfileReducer from "./slices/getPrimaryUserProfileSlice";
import getProgramsReducer from "./slices/getProgramsSlice";
import gstOnboardReducer from "./slices/gstOnboardSlice";
import inventorySearchReducer from "./slices/inventorySearchSlice";
import lenderReducer from "./slices/lenderSlice";
import masterHsnSacSliceReducer from "./slices/masterHsnSacSlice";
import notificationReducer from "./slices/notificationSlice";
import notificationsListReducer from "./slices/notificationsListSlice";
import onboardProfileReducer from "./slices/onboardProfileSlice";
import paymentMethodsReducer from "./slices/paymentMethodsSlice";
import preOrderListReducer from "./slices/preOrderSlice";
import productReducer from "./slices/productSlice";
import programCampaignReducer from "./slices/programCampaignSlice";
import programChildrenReducer from "./slices/programChildrenSlice";
import programInviteReducer from "./slices/programInviteSlice";
import programMembershipReducer from "./slices/programMembershipSlice";
import programSchemeReducer from "./slices/programSchemeSlice";
import purchaseInvoiceReducer from "./slices/purchaseInvoiceSlice";
import purchaseOrderReducer from "./slices/purchaseOrderSlice";
import quotationListReducer from "./slices/quotationSlice";
import customerSearchReducer from "./slices/searchCustomerSlice";
import userRegisterReducer from "./slices/userRegisterSlice";
import verifyAccountSliceReducer from "./slices/verifyAccountSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  userRegister: userRegisterReducer,
  emailVerify: emailVerifyReducer,
  gstOnboard: gstOnboardReducer,
  onboardProfile: onboardProfileReducer,
  aaGenerateUrl: aaGenerateUrlReducer,
  callbackForStatus: callbackForStatusReducer,
  businessReport: businessReportReducer,
  primaryUserProfile: getPrimaryUserProfileReducer,
  getGSTProfileData: getGSTProfileDataReducer,
  verifyAccount: verifyAccountSliceReducer,
  invoicePreferenceSingle: invoicePreferenceSingleSliceReducer,
  businessDataByBusinessId: businessDataByBusinessIdSliceReducer,
  getPrograms: getProgramsReducer,
  createInvoicePreferenceSlice: createInvoicePreferenceSliceReducer,
  masterHsnSac: masterHsnSacSliceReducer,
  customerSearch: customerSearchReducer,
  getInvoicePreferance: getInvoicePreferanceReducer,
  purchaseInvoice: purchaseInvoiceReducer,
  allState: allStateReducer,
  getAllSalesInvoice: getAllSalesInvoiceReducer,
  getInvoiceDraft: getInvoiceDraftReducer,
  getInvoicePreferanceSingle: getInvoicePreferanceSingleReducer,
  inventorySearch: inventorySearchReducer,
  getAllInstitution: getAllInstitutionReducer,
  notification: notificationReducer,
  notificationsList: notificationsListReducer,
  paymentMethods: paymentMethodsReducer,
  quotationList: quotationListReducer,
  lenders: lenderReducer,
  programMembership: programMembershipReducer,
  allBidList: allBidReducer,
  allPurchaseOrderList: purchaseOrderReducer,
  allPreOrderList: preOrderListReducer,
  product: productReducer,

  // Admin //
  admin: adminReducer,
  adminEmailVerify: adminEmailVerifyReducer,
  adminProfile: adminProfileReducer,
  program: programReducer,
  businessProfile: businessProfileReducer,
  programInvite: programInviteReducer,
  programScheme: programSchemeReducer,
  programCampaign: programCampaignReducer,
  programChildren: programChildrenReducer,
});

export default rootReducer;

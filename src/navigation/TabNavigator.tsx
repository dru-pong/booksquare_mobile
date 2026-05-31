/**
 * BookSquare — Navigation Structure
 *
 * Bottom tabs (always visible, 4 tabs):
 *   Dashboard, Customers, Books, Cash Book
 *
 * Drawer (slides over everything, tabs still visible underneath):
 *   Home, Invoices, Reports, Profile, Logout
 *
 * Invoices + Reports are navigated to by resetting to a hidden tab
 * that lives inside the tab navigator, so tabs never disappear.
 */

import React from "react";
import { TouchableOpacity, StyleSheet, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing } from "../constants/theme";
import DrawerContent from "../components/DrawerContent";

// Screens
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import { CustomerListScreen, CustomerDetailScreen, CustomerFormScreen } from "../screens/customers";
import { InvoiceListScreen, InvoiceDetailScreen, CreateInvoiceScreen, RecordPaymentScreen } from "../screens/invoices";
import { SessionListScreen, SessionDetailScreen, SessionFormScreen, BookPriceFormScreen } from "../screens/books";
import { CashbookListScreen, CashbookFormScreen } from "../screens/cashbook";
import { ReportPickerScreen, ReportViewScreen, CustomerPickerScreen } from "../screens/reports";
import ProfileScreen from "../screens/auth/ProfileScreen";
import { OrderListScreen, OrderDetailScreen, CreateOrderScreen, RecordDeliveryScreen } from "../screens/orders";
import { PrinterListScreen, PrinterDetailScreen, PrinterFormScreen, PrintJobDetailScreen, PrintJobFormScreen, CashAdvanceFormScreen } from "../screens/printer";

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const DashStack = createNativeStackNavigator();
const CustStack = createNativeStackNavigator();
const InvStack = createNativeStackNavigator();
const BookStack = createNativeStackNavigator();
const CashStack = createNativeStackNavigator();
const RepStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const OrdersStack = createNativeStackNavigator();
const PrintersStack = createNativeStackNavigator();

// ── Header styles ──
const hdrStyle = {
  backgroundColor: Colors.surface,
  elevation: 0,
  shadowOpacity: 0,
  borderBottomWidth: 0.5,
  borderBottomColor: Colors.border,
};
const hdrTitleStyle = {
  fontSize: FontSize.lg,
  fontWeight: "600" as const,
  color: Colors.text,
};
const stackOpts = { headerStyle: hdrStyle, headerTitleStyle: hdrTitleStyle, headerTintColor: Colors.text };

// ── Hamburger button ──
function MenuButton({ navigation }: any) {
  // Walk up to the drawer navigator
  let nav = navigation;
  while (nav && !nav.openDrawer) {
    nav = nav.getParent();
  }
  return (
    <TouchableOpacity
      onPress={() => nav?.openDrawer()}
      style={{ paddingLeft: Spacing.lg, paddingRight: Spacing.sm }}
    >
      <Ionicons name="menu-outline" size={26} color={Colors.text} />
    </TouchableOpacity>
  );
}

// ── Stack navigators (all inside tabs — tabs never disappear) ──

function DashTab() {
  return (
    <DashStack.Navigator screenOptions={stackOpts}>
      <DashStack.Screen name="DashHome" component={DashboardScreen}
        options={({ navigation }) => ({ title: "Dashboard", headerLeft: () => <MenuButton navigation={navigation} /> })} />
    </DashStack.Navigator>
  );
}

function CustomersTab() {
  return (
    <CustStack.Navigator screenOptions={stackOpts}>
      <CustStack.Screen name="CustomerList" component={CustomerListScreen}
        options={({ navigation }) => ({ title: "Customers", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <CustStack.Screen name="CustomerDetail" component={CustomerDetailScreen} options={{ title: "Customer" }} />
      <CustStack.Screen name="CustomerForm" component={CustomerFormScreen} options={{ title: "Customer" }} />
      <CustStack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: "Invoice" }} />
      <CustStack.Screen name="RecordPayment" component={RecordPaymentScreen} options={{ title: "Payment" }} />
    </CustStack.Navigator>
  );
}

function InvoicesTab() {
  return (
    <InvStack.Navigator screenOptions={stackOpts}>
      <InvStack.Screen name="InvoiceList" component={InvoiceListScreen}
        options={({ navigation }) => ({ title: "Invoices", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <InvStack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: "Invoice" }} />
      <InvStack.Screen name="CreateInvoice" component={CreateInvoiceScreen} options={{ title: "New Invoice" }} />
      <InvStack.Screen name="RecordPayment" component={RecordPaymentScreen} options={{ title: "Payment" }} />
    </InvStack.Navigator>
  );
}

function BooksTab() {
  return (
    <BookStack.Navigator screenOptions={stackOpts}>
      <BookStack.Screen name="SessionList" component={SessionListScreen}
        options={({ navigation }) => ({ title: "Pricing sessions", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <BookStack.Screen name="SessionDetail" component={SessionDetailScreen} options={{ title: "Session" }} />
      <BookStack.Screen name="SessionForm" component={SessionFormScreen} options={{ title: "New session" }} />
      <BookStack.Screen name="BookPriceForm" component={BookPriceFormScreen} options={{ title: "Book price" }} />
    </BookStack.Navigator>
  );
}

function CashbookTab() {
  return (
    <CashStack.Navigator screenOptions={stackOpts}>
      <CashStack.Screen name="CashbookList" component={CashbookListScreen}
        options={({ navigation }) => ({ title: "Cash Book", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <CashStack.Screen name="CashbookForm" component={CashbookFormScreen} options={{ title: "Record debt" }} />
    </CashStack.Navigator>
  );
}

function ReportsTab() {
  return (
    <RepStack.Navigator screenOptions={stackOpts}>
      <RepStack.Screen name="ReportPicker" component={ReportPickerScreen}
        options={({ navigation }) => ({ title: "Reports", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <RepStack.Screen name="ReportView" component={ReportViewScreen}
        options={({ route }: any) => ({ title: route.params?.reportTitle || "Report" })} />
      <RepStack.Screen name="CustomerPicker" component={CustomerPickerScreen} options={{ title: "Pick customer" }} />
    </RepStack.Navigator>
  );
}

function ProfileTab() {
  return (
    <ProfileStack.Navigator screenOptions={stackOpts}>
      <ProfileStack.Screen name="ProfileHome" component={ProfileScreen}
        options={({ navigation }) => ({ title: "Profile", headerLeft: () => <MenuButton navigation={navigation} /> })} />
    </ProfileStack.Navigator>
  );
}

function OrdersTab() {
  return (
    <OrdersStack.Navigator screenOptions={stackOpts}>
      <OrdersStack.Screen name="OrderList" component={OrderListScreen}
        options={({ navigation }) => ({ title: "Orders", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <OrdersStack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: "Order" }} />
      <OrdersStack.Screen name="CreateOrder" component={CreateOrderScreen} options={{ title: "New Order" }} />
      <OrdersStack.Screen name="RecordDelivery" component={RecordDeliveryScreen} options={{ title: "Record Delivery" }} />
    </OrdersStack.Navigator>
  );
}

function PrintersTab() {
  return (
    <PrintersStack.Navigator screenOptions={stackOpts}>
      <PrintersStack.Screen name="PrinterList" component={PrinterListScreen}
        options={({ navigation }) => ({ title: "Printers", headerLeft: () => <MenuButton navigation={navigation} /> })} />
      <PrintersStack.Screen name="PrinterDetail" component={PrinterDetailScreen} options={{ title: "Printer" }} />
      <PrintersStack.Screen name="PrinterForm" component={PrinterFormScreen} options={{ title: "Add Printer" }} />
      <PrintersStack.Screen name="PrintJobDetail" component={PrintJobDetailScreen} options={{ title: "Print Job" }} />
      <PrintersStack.Screen name="PrintJobForm" component={PrintJobFormScreen} options={{ title: "New Job" }} />
      <PrintersStack.Screen name="CashAdvanceForm" component={CashAdvanceFormScreen} options={{ title: "Cash Advance" }} />
    </PrintersStack.Navigator>
  );
}

// ── Tab icon map ──
const TAB_ICONS: Record<string, { focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap }> = {
  Dashboard: { focused: "pie-chart",       unfocused: "pie-chart-outline" },
  Customers: { focused: "people",          unfocused: "people-outline" },
  Books:     { focused: "book",            unfocused: "book-outline" },
  Cashbook:  { focused: "wallet",          unfocused: "wallet-outline" },
  // Hidden tabs (no icon needed but defined for safety)
  Invoices:  { focused: "document-text",   unfocused: "document-text-outline" },
  Reports:   { focused: "bar-chart",       unfocused: "bar-chart-outline" },
  Profile:   { focused: "person",          unfocused: "person-outline" },
  Orders:    { focused: "cart",            unfocused: "cart-outline" },
  Printers:  { focused: "print",           unfocused: "print-outline" },
};

// ── Bottom Tabs (4 visible + 3 hidden) ──
function AllTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) => {
          const ic = TAB_ICONS[route.name] || TAB_ICONS.Dashboard;
          return <Ionicons name={focused ? ic.focused : ic.unfocused} size={22} color={color} />;
        },
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarStyle: st.bar,
        tabBarLabelStyle: st.label,
      })}
    >
      {/* 4 visible tabs */}
      <Tab.Screen name="Dashboard" component={DashTab} />
      <Tab.Screen name="Customers" component={CustomersTab} />
      <Tab.Screen name="Books" component={BooksTab} />
      <Tab.Screen name="Cashbook" component={CashbookTab} options={{ title: "Cash Book" }} />

      {/* Hidden tabs — accessible from drawer, tabs still visible */}
      <Tab.Screen name="Invoices" component={InvoicesTab} options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }} />
      <Tab.Screen name="Reports" component={ReportsTab} options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }} />
      <Tab.Screen name="Profile" component={ProfileTab} options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }} />
      <Tab.Screen name="Orders" component={OrdersTab} options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }} />
      <Tab.Screen name="Printers" component={PrintersTab} options={{ tabBarButton: () => null, tabBarItemStyle: { display: "none" } }} />
    </Tab.Navigator>
  );
}

// ── Drawer wraps everything ──
export default function TabNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        drawerStyle: { width: 280, backgroundColor: Colors.background },
        overlayColor: "rgba(0,0,0,0.4)",
        swipeEdgeWidth: 50,
      }}
    >
      <Drawer.Screen name="Main" component={AllTabs} />
    </Drawer.Navigator>
  );
}

const st = StyleSheet.create({
  bar: {
    backgroundColor: Colors.tabBackground,
    borderTopColor: Colors.border,
    borderTopWidth: 0.5,
    height: 85,
    paddingBottom: 20,
    paddingTop: 8,
  },
  label: { fontSize: FontSize.xs, fontWeight: "500" },
});

# Welcome to Rent Squirrel

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

## Wireframes

![Logo](file-1.jpg)
![Logo](file-2.jpg)

## HIG

### Layout - Best Practices

Group related items to help people find the information they want. For example, you might use negative space, background shapes, colors, materials, or separator lines to show when elements are related and to separate information into distinct areas. When you do so, ensure that content and controls remain clearly distinct.

Make essential information easy to find by giving it sufficient space. People want to view the most important information right away, so don’t obscure it by crowding it with nonessential details. You can make secondary information available in other parts of the window, or include it in an additional view.
_____________________________________________________________________________________

In my app, I needed to display data in a clean way, so I focused on building a layout that was easy to scan and use. I followed a guideline from the layout section in the Human Interface Guidlines that explaines it's best practice to group related items to help people find the information they want . Each dashboard shows clear links to the pages they need, and I grouped related items together so users can find what they are liiking for without thinking too hard.

### Managing accounts - Best practices

Delay sign-in for as long as possible. People often abandon apps when they’re forced to sign in before they can do anything useful. To help avoid this situation, give people a chance to get a sense of what your app or game does before asking them to make a commitment to it. For example, a shopping app might let people browse as much as they want, requiring sign-in only when they’re ready to make a purchase.

_____________________________________________________________________________________

With Rent Squirrel, you need to have an account in order to do any of the main functions like creating properties, making maintenance requests or signing leases. Althought this is true, I wanted to follow this best practice found in HIG under managing accounts to delay sign-in for as long as possible. I allow tenants who are applying for a property to start and complete an application without signing in. This removes friction and keeps them from going through a full account setup when their application might not be approved.

## How it works

### Getting Started

When you first open the app, you'll be presented with a login screen. If you are looking to apply for an apartment click 'Fill out application'. If you are wanting to create an account, click "Create Account" to create one. You'll be asked to select your role (Landlord, Tenant, or Maintenance Worker) and provide basic information including your name, email, and password. You will not be able to create a tenant or a maintenance worker account with out a certain code from your landlord. This is because you will need a certain code in order to be linked to your landlord. For demonstration purposes, there is an admin backdoor: entering "admin" for both the email and password will take you to an admin panel where you can delete all of the data.

### For Landlords

After logging in as a landlord, you'll see a main dashboard with several navigation options. The "Properties" section is where you manage your rental units. Click the "+ Add New Property" button to create a new property listing by entering the property name, address, monthly rent, and optionally uploading a photo. Once properties are added, they appear as cards showing the property details, rent amount, and occupancy status (Vacant or Occupied).

When tenants apply to your properties, you'll see notification badges on the property cards indicating pending applications. Click on these badges to review applications. In the application details screen, you can view the tenant's information and either approve or deny the application. If you approve an application, the tenant will be assigned to that property. It will generate a Tenant ID which you will need to share with your tenant for them to be able to create their account. You can also find this code on the contacts page in their tenant information. After you approve an application you'll see a "Lease Required" badge appear on the property card. Click this badge to create a lease agreement by entering the lease start and end dates along with any additional terms. The system will automatically generate the lease document.

The "Maintenance" tab shows all maintenance requests from your tenants, organized into "Incomplete" and "Complete" tabs. You can click on any request to view full details and assign maintenance requests to maintenance workers in your system.

To invite a Maintenance worker to make an account linked to your properties, you will need to give them your landlord ID which is found on the settings page.

### For Tenants

Tenants will not be able to log in until they have applied to a property and have been accepted. They will need a code that their landlord will give them in order to log in.

Tenants log in to find their dashboard with several key features. The "My Property" section displays information about your current rental, including the property name, address, rent amount, and landlord contact information.

The "Maintenance" tab is where you submit and track maintenance requests. Click the "+ New Maintenance Request" button to create a request.

The "Lease" section displays your current lease agreement. If you havent signed it yet you will need to sign it. 

### For Maintenance Workers

Maintenance workers log in to see a list of all maintenance requests assigned to them. Click on any request to view full details and update the status as you work through repairs. You can mark requests as "Completed" when the job is finished.

### Navigation and General Features

All user types can access their profile settings and log out from the main navigation menu on the settings page. All screens include a back button or header navigation to help you move through the app easily. The app automatically saves all data locally on your device using AsyncStorage, so your information persists between sessions.

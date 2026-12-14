
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// =====================================================
// LANGUAGE PREFERENCE
// =====================================================

const savedLanguage =
  localStorage.getItem("fastmedic-language") || "en";

// =====================================================
// TRANSLATIONS
// =====================================================

const resources = {
  en: {
    translation: {
      // NAVIGATION
      home: "Home",
      products: "Products",
      cart: "My Cart",
      login: "Login",
      register: "Register",
      profile: "My Profile",
      orders: "My Orders",
      logout: "Logout",
      myOrders: "My Orders",
      myProfile: "My Profile",
      aiAssistantTitle: "AI Assistant",
      notificationsTitle: "Notifications",

      // HOMEPAGE
      welcome: "YOUR HEALTH, OUR PRIORITY",
      subtitle: "Healthcare made simple and accessible.",
      heroDescription:
        "Order your medicines and healthcare essentials from home. FastMedicSomone brings your pharmacy closer to you.",
      exploreProducts: "Explore products",
      discoverCategories: "Discover categories",
      search: "Search medicines and health products...",
      searchButton: "Search",
      categoriesTitle: "Explore our categories",
      categoriesDescription:
        "Find the healthcare products you need.",
      medicines: "Medicines",
      vitamins: "Vitamins",
      personalCare: "Personal care",
      firstAid: "First aid",
      explore: "Explore products",
      localDelivery: "Local delivery",
      trustedPharmacy: "Trusted pharmacy",
      easyOrdering: "Easy ordering",
      localDeliveryDescription:
        "Convenient delivery within our Somone service area.",
      trustedPharmacyDescription:
        "Healthcare products handled with professional care.",
      easyOrderingDescription:
        "A simple experience designed for everyone.",
      localPartner: "Your local healthcare partner.",
      deliveryService: "Local medicine delivery",
      deliveringIn: "Delivering in Somone, Senegal",

      // AUTHENTICATION
      welcomeBack: "Welcome back",
      createAccount: "Create your account",
      firstName: "First name",
      lastName: "Last name",
      email: "Email address",
      phone: "Phone number",
      password: "Password",
      confirmPassword: "Confirm password",
      forgotPassword: "Forgot password?",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      signIn: "Sign in",
      signUp: "Sign up",

      // PASSWORD RESET
      forgotPasswordTitle: "Forgot your password?",
      forgotPasswordDescription:
        "Enter your email address and we'll help you reset your password.",
      sendResetLink: "Send reset link",
      resetEmailSent:
        "If an account exists with this email, a password reset link has been sent.",
      resetPasswordTitle: "Reset your password",
      resetPasswordDescription:
        "Enter your new password below.",
      newPassword: "New password",
      confirmNewPassword: "Confirm new password",
      resetPasswordButton: "Reset password",
      passwordResetSuccess:
        "Your password has been reset successfully.",
      passwordMismatch: "Passwords do not match.",
      passwordTooShort:
        "Password must contain at least 8 characters.",
      invalidResetLink: "Invalid or expired reset link.",
      backToLogin: "Back to login",

      // PRODUCTS
      allProducts: "All products",
      productDetails: "Product details",
      description: "Description",
      price: "Price",
      quantity: "Quantity",
      availability: "Availability",
      inStock: "In stock",
      outOfStock: "Out of stock",
      addToCart: "Add to cart",
      addedToCart: "Product added to your cart successfully!",
      prescriptionRequired: "Prescription required",
      productNotFound: "Product not found.",
      available: "Available",
      viewCart: "View cart",

      // CART
      shoppingCart: "Shopping cart",
      emptyCart: "Your cart is empty.",
      continueShopping: "Continue shopping",
      subtotal: "Subtotal",
      total: "Total",
      remove: "Remove",
      update: "Update",
      cartDescription: "Review the items in your cart.",
      emptyCartDescription:
        "You haven't added any products to your cart yet.",
      orderSummary: "Order summary",
      items: "Items",
      deliveryFee: "Delivery fee",
      toBeCalculated: "To be calculated",
      proceedToCheckout: "Proceed to checkout",
      somoneDeliveryNotice:
        "Delivery is currently available in Somone, Senegal.",

      // CHECKOUT
      checkout: "Checkout",
      deliveryAddress: "Delivery address",
      selectAddress: "Select a delivery address",
      addAddress: "Add address",
      recipientName: "Recipient name",
      streetAddress: "Street address",
      city: "City",
      region: "Region",
      deliveryInstructions: "Delivery instructions",
      paymentMethod: "Payment method",
      placeOrder: "Place order",
      orderSuccess: "Your order has been placed successfully!",
      completeAddressFields: "Please complete all address fields.",
      selectValidAddress: "Please select a valid delivery address.",
      orderError: "Unable to place your order.",
      checkoutError: "Something went wrong during checkout.",
      viewMyOrders: "View my orders",
      checkoutDescription: "Complete your order.",
      chooseSavedAddress: "Choose a saved address",
      default: "Default",
      fullNamePlaceholder: "Enter recipient's full name",
      addressPlaceholder: "Enter your delivery address",
      instructionsPlaceholder: "Additional delivery instructions",
      addressSavedNotice: "Address saved successfully.",
      cashOnDelivery: "Cash on delivery",
      bankCard: "Bank card",
      paymentNotConnected:
        "Online payment processing is not connected yet.",
      placingOrder: "Placing order...",
      orderConfirmationNotice:
        "Please review your delivery details before confirming.",

      // PROFILE
      personalInformation: "Personal information",
      savedAddresses: "Saved addresses",
      editProfile: "Edit profile",
      logoutError: "Unable to log out.",
      myAccount: "My account",
      accountDescription: "Manage your personal account.",
      customerAccount: "Customer account",
      myAddresses: "My addresses",
      security: "Security",
      myDeliveryAddresses: "My delivery addresses",
      noSavedAddresses: "You have no saved addresses yet.",
      accountDetails: "Account details",
      accountSecurity: "Account security",
      securityDescription: "Keep your account secure.",
      resetPassword: "Reset password",
      myPrescriptions: "My prescriptions",
      prescriptionDescription:
        "Upload and manage your medical prescriptions.",
      managePrescriptions: "Manage prescriptions",

      // ORDERS
      orderHistory: "Order history",
      orderNumber: "Order number",
      orderDate: "Order date",
      orderStatus: "Order status",
      viewOrder: "View order",
      noOrders: "You haven't placed any orders yet.",
      allOrders: "All orders",
      pending: "Pending",
      processing: "Processing",
      cancelled: "Cancelled",
      awaitingPrescription: "Awaiting prescription",
      confirmed: "Confirmed",
      preparing: "Preparing",
      outForDelivery: "Out for delivery",
      ordersDescription: "View and manage your orders.",
      noOrdersDescription:
        "Your orders will appear here after you make a purchase.",
      startShopping: "Start shopping",
      pendingDescription: "Your order is waiting for confirmation.",
      inDelivery: "In delivery",
      inDeliveryDescription: "Your order is on its way.",
      deliveredDescription: "Your order has been delivered.",

      // DELIVERY TRACKING
      deliveryTracking: "Delivery tracking",
      trackOrder: "Track order",
      deliveryStatus: "Delivery status",
      trackingError: "Unable to load delivery information.",
      assigned: "Assigned",
      pickedUp: "Picked up",
      inTransit: "In transit",
      deliveryFailed: "Delivery failed",
      awaitingCourier: "Waiting for courier assignment.",
      trackingNumber: "Tracking number",
      deliveryProgress: "Delivery progress",
      completed: "Completed",
      waiting: "Waiting",
      deliveryInformation: "Delivery information",
      yourCourier: "Your courier",
      trackingHistory: "Tracking history",
      noUpdates: "No tracking updates yet.",
      backToOrders: "Back to orders",
      trackingDescription:
        "Follow the progress of your delivery.",

      // PRESCRIPTIONS
      prescriptionsTitle: "My prescriptions",
      uploadPrescription: "Upload prescription",
      prescriptionFile: "Prescription file",
      chooseFile: "Choose file",
      noFileSelected: "No file selected.",
      prescriptionNotes: "Additional notes",
      prescriptionNotesPlaceholder:
        "Add any relevant information...",
      relatedOrder: "Related order",
      optional: "Optional",
      upload: "Upload",
      uploading: "Uploading...",
      prescriptionUploaded:
        "Prescription uploaded successfully.",
      prescriptionUploadError:
        "Unable to upload your prescription.",
      prescriptionHistory: "Prescription history",
      noPrescriptions: "You haven't uploaded any prescriptions yet.",
      pendingReview: "Pending review",
      approved: "Approved",
      rejected: "Rejected",
      rejectionReason: "Reason for rejection",
      reviewedBy: "Reviewed by",
      prescriptionRequirements:
        "Accepted formats: JPG, JPEG, PNG and PDF. Maximum size: 5 MB.",
      prescriptionDisclaimer:
        "Your prescription will be reviewed by a qualified professional.",

      // AI ASSISTANT
      aiAssistantDescription:
        "Ask general questions about medicines and healthcare.",
      aiWelcome:
        "Hello! I'm your FastMedicSomone health information assistant. How can I help you today?",
      askQuestion: "Ask a question...",
      sendMessage: "Send message",
      thinking: "Thinking...",
      aiError: "Unable to get a response. Please try again.",
      aiDisclaimer:
        "This assistant provides educational information only. It does not diagnose conditions or prescribe medicines. Always consult a qualified healthcare professional.",
      emergencyNotice:
        "If you are experiencing a medical emergency, seek emergency medical assistance immediately.",
      clearConversation: "Clear conversation",

      // NOTIFICATIONS
      notificationsDescription:
        "Stay updated about your orders and account.",
      unreadNotifications: "Unread notifications",
      markAsRead: "Mark as read",
      markAllAsRead: "Mark all as read",
      deleteNotification: "Delete notification",
      noNotifications: "You have no notifications.",
      allCaughtUp: "You're all caught up!",
      notificationDeleted: "Notification deleted.",
      notificationError: "Unable to load notifications.",
      orderNotification: "Order update",
      paymentNotification: "Payment update",
      deliveryNotification: "Delivery update",
      prescriptionNotification: "Prescription update",

      // FOOTER
      footerDescription:
        "Your local healthcare partner. Making medicine and healthcare essentials more accessible in Somone.",
      quickLinks: "Quick links",
      contactUs: "Contact us",
      contactNotice:
        "Contact details will be available here soon.",
      healthInformation: "Health information",
      footerDisclaimer:
        "Information provided by FastMedicSomone is for educational purposes and does not replace professional medical advice. Always consult a qualified healthcare professional.",
      allRightsReserved: "All rights reserved.",
      madeWith: "Made with",
      inSomone: "in Somone, Senegal",

      // GENERAL
      loading: "Loading...",
      error: "Something went wrong.",
      success: "Successful!",
      cancel: "Cancel",
      save: "Save",
      back: "Back",
      submit: "Submit",
      required: "This field is required.",
      tryAgain: "Please try again.",
      close: "Close",
      yes: "Yes",
      no: "No",
      searchPlaceholder: "Search...",
      noResults: "No results found.",
      selectOption: "Select an option",
      confirm: "Confirm",
      edit: "Edit",
      delete: "Delete",
      details: "Details",
      status: "Status",
      date: "Date",
      name: "Name",
      actions: "Actions",
    },
  },

  fr: {
    translation: {
      // NAVIGATION
      home: "Accueil",
      products: "Produits",
      cart: "Mon panier",
      login: "Connexion",
      register: "S'inscrire",
      profile: "Mon profil",
      orders: "Mes commandes",
      logout: "Déconnexion",
      myOrders: "Mes commandes",
      myProfile: "Mon profil",
      aiAssistantTitle: "Assistant IA",
      notificationsTitle: "Notifications",

      // HOMEPAGE
      welcome: "VOTRE SANTÉ, NOTRE PRIORITÉ",
      subtitle: "Des soins de santé simples et accessibles.",
      heroDescription:
        "Commandez vos médicaments et produits de santé depuis chez vous. FastMedicSomone rapproche votre pharmacie de vous.",
      exploreProducts: "Voir les produits",
      discoverCategories: "Découvrir les catégories",
      search: "Rechercher des médicaments et produits de santé...",
      searchButton: "Rechercher",
      categoriesTitle: "Découvrez nos catégories",
      categoriesDescription:
        "Trouvez les produits de santé dont vous avez besoin.",
      medicines: "Médicaments",
      vitamins: "Vitamines",
      personalCare: "Soins personnels",
      firstAid: "Premiers secours",
      explore: "Voir les produits",
      localDelivery: "Livraison locale",
      trustedPharmacy: "Pharmacie de confiance",
      easyOrdering: "Commande facile",
      localDeliveryDescription:
        "Livraison pratique dans notre zone de service à Somone.",
      trustedPharmacyDescription:
        "Des produits de santé pris en charge avec professionnalisme.",
      easyOrderingDescription:
        "Une expérience simple conçue pour tous.",
      localPartner: "Votre partenaire santé local.",
      deliveryService: "Livraison locale de médicaments",
      deliveringIn: "Livraison à Somone, Sénégal",

      // AUTHENTIFICATION
      welcomeBack: "Bienvenue",
      createAccount: "Créez votre compte",
      firstName: "Prénom",
      lastName: "Nom",
      email: "Adresse e-mail",
      phone: "Numéro de téléphone",
      password: "Mot de passe",
      confirmPassword: "Confirmer le mot de passe",
      forgotPassword: "Mot de passe oublié ?",
      noAccount: "Vous n'avez pas de compte ?",
      haveAccount: "Vous avez déjà un compte ?",
      signIn: "Se connecter",
      signUp: "S'inscrire",

      // RÉINITIALISATION DU MOT DE PASSE
      forgotPasswordTitle: "Mot de passe oublié ?",
      forgotPasswordDescription:
        "Entrez votre adresse e-mail pour réinitialiser votre mot de passe.",
      sendResetLink: "Envoyer le lien",
      resetEmailSent:
        "Si un compte existe avec cette adresse, un lien de réinitialisation a été envoyé.",
      resetPasswordTitle: "Réinitialiser votre mot de passe",
      resetPasswordDescription:
        "Entrez votre nouveau mot de passe ci-dessous.",
      newPassword: "Nouveau mot de passe",
      confirmNewPassword: "Confirmer le nouveau mot de passe",
      resetPasswordButton: "Réinitialiser le mot de passe",
      passwordResetSuccess:
        "Votre mot de passe a été réinitialisé avec succès.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      passwordTooShort:
        "Le mot de passe doit contenir au moins 8 caractères.",
      invalidResetLink: "Lien invalide ou expiré.",
      backToLogin: "Retour à la connexion",

      // PRODUITS
      allProducts: "Tous les produits",
      productDetails: "Détails du produit",
      description: "Description",
      price: "Prix",
      quantity: "Quantité",
      availability: "Disponibilité",
      inStock: "En stock",
      outOfStock: "Rupture de stock",
      addToCart: "Ajouter au panier",
      addedToCart: "Produit ajouté à votre panier avec succès !",
      prescriptionRequired: "Ordonnance obligatoire",
      productNotFound: "Produit introuvable.",
      available: "Disponible",
      viewCart: "Voir le panier",

      // PANIER
      shoppingCart: "Mon panier",
      emptyCart: "Votre panier est vide.",
      continueShopping: "Continuer vos achats",
      subtotal: "Sous-total",
      total: "Total",
      remove: "Supprimer",
      update: "Mettre à jour",
      cartDescription: "Vérifiez les articles de votre panier.",
      emptyCartDescription:
        "Vous n'avez pas encore ajouté de produits à votre panier.",
      orderSummary: "Récapitulatif de la commande",
      items: "Articles",
      deliveryFee: "Frais de livraison",
      toBeCalculated: "À calculer",
      proceedToCheckout: "Passer à la commande",
      somoneDeliveryNotice:
        "La livraison est actuellement disponible à Somone, Sénégal.",

      // COMMANDE
      checkout: "Commande",
      deliveryAddress: "Adresse de livraison",
      selectAddress: "Sélectionnez une adresse de livraison",
      addAddress: "Ajouter une adresse",
      recipientName: "Nom du destinataire",
      streetAddress: "Adresse",
      city: "Ville",
      region: "Région",
      deliveryInstructions: "Instructions de livraison",
      paymentMethod: "Mode de paiement",
      placeOrder: "Passer la commande",
      orderSuccess: "Votre commande a été passée avec succès !",
      completeAddressFields: "Veuillez remplir tous les champs de l'adresse.",
      selectValidAddress: "Veuillez sélectionner une adresse valide.",
      orderError: "Impossible de passer votre commande.",
      checkoutError: "Une erreur est survenue lors de la commande.",
      viewMyOrders: "Voir mes commandes",
      checkoutDescription: "Finalisez votre commande.",
      chooseSavedAddress: "Choisir une adresse enregistrée",
      default: "Par défaut",
      fullNamePlaceholder: "Entrez le nom complet du destinataire",
      addressPlaceholder: "Entrez votre adresse de livraison",
      instructionsPlaceholder: "Instructions supplémentaires de livraison",
      addressSavedNotice: "Adresse enregistrée avec succès.",
      cashOnDelivery: "Paiement à la livraison",
      bankCard: "Carte bancaire",
      paymentNotConnected:
        "Le paiement en ligne n'est pas encore connecté.",
      placingOrder: "Commande en cours...",
      orderConfirmationNotice:
        "Vérifiez vos informations de livraison avant de confirmer.",

      // PROFIL
      personalInformation: "Informations personnelles",
      savedAddresses: "Adresses enregistrées",
      editProfile: "Modifier le profil",
      logoutError: "Impossible de se déconnecter.",
      myAccount: "Mon compte",
      accountDescription: "Gérez votre compte personnel.",
      customerAccount: "Compte client",
      myAddresses: "Mes adresses",
      security: "Sécurité",
      myDeliveryAddresses: "Mes adresses de livraison",
      noSavedAddresses: "Vous n'avez pas encore d'adresse enregistrée.",
      accountDetails: "Détails du compte",
      accountSecurity: "Sécurité du compte",
      securityDescription: "Protégez votre compte.",
      resetPassword: "Réinitialiser le mot de passe",
      myPrescriptions: "Mes ordonnances",
      prescriptionDescription:
        "Téléchargez et gérez vos ordonnances médicales.",
      managePrescriptions: "Gérer les ordonnances",

      // COMMANDES
      orderHistory: "Historique des commandes",
      orderNumber: "Numéro de commande",
      orderDate: "Date de commande",
      orderStatus: "Statut de la commande",
      viewOrder: "Voir la commande",
      noOrders: "Vous n'avez pas encore passé de commande.",
      allOrders: "Toutes les commandes",
      pending: "En attente",
      processing: "En traitement",
      cancelled: "Annulée",
      awaitingPrescription: "En attente d'ordonnance",
      confirmed: "Confirmée",
      preparing: "En préparation",
      outForDelivery: "En cours de livraison",
      ordersDescription: "Consultez et gérez vos commandes.",
      noOrdersDescription:
        "Vos commandes apparaîtront ici après votre premier achat.",
      startShopping: "Commencer mes achats",
      pendingDescription: "Votre commande est en attente de confirmation.",
      inDelivery: "En livraison",
      inDeliveryDescription: "Votre commande est en route.",
      deliveredDescription: "Votre commande a été livrée.",

      // SUIVI DE LIVRAISON
      deliveryTracking: "Suivi de livraison",
      trackOrder: "Suivre la commande",
      deliveryStatus: "Statut de livraison",
      trackingError: "Impossible de charger les informations de livraison.",
      assigned: "Attribuée",
      pickedUp: "Récupérée",
      inTransit: "En transit",
      deliveryFailed: "Échec de la livraison",
      awaitingCourier: "En attente de l'attribution d'un livreur.",
      trackingNumber: "Numéro de suivi",
      deliveryProgress: "Progression de la livraison",
      completed: "Terminé",
      waiting: "En attente",
      deliveryInformation: "Informations de livraison",
      yourCourier: "Votre livreur",
      trackingHistory: "Historique du suivi",
      noUpdates: "Aucune mise à jour pour le moment.",
      backToOrders: "Retour aux commandes",
      trackingDescription:
        "Suivez la progression de votre livraison.",

      // ORDONNANCES
      prescriptionsTitle: "Mes ordonnances",
      uploadPrescription: "Télécharger une ordonnance",
      prescriptionFile: "Fichier de l'ordonnance",
      chooseFile: "Choisir un fichier",
      noFileSelected: "Aucun fichier sélectionné.",
      prescriptionNotes: "Notes supplémentaires",
      prescriptionNotesPlaceholder:
        "Ajoutez des informations utiles...",
      relatedOrder: "Commande associée",
      optional: "Facultatif",
      upload: "Télécharger",
      uploading: "Téléchargement...",
      prescriptionUploaded:
        "Ordonnance téléchargée avec succès.",
      prescriptionUploadError:
        "Impossible de télécharger votre ordonnance.",
      prescriptionHistory: "Historique des ordonnances",
      noPrescriptions:
        "Vous n'avez pas encore téléchargé d'ordonnance.",
      pendingReview: "En attente de vérification",
      approved: "Approuvée",
      rejected: "Rejetée",
      rejectionReason: "Motif du rejet",
      reviewedBy: "Vérifiée par",
      prescriptionRequirements:
        "Formats acceptés : JPG, JPEG, PNG et PDF. Taille maximale : 5 Mo.",
      prescriptionDisclaimer:
        "Votre ordonnance sera vérifiée par un professionnel qualifié.",

      // ASSISTANT IA
      aiAssistantDescription:
        "Posez des questions générales sur les médicaments et la santé.",
      aiWelcome:
        "Bonjour ! Je suis votre assistant d'information santé FastMedicSomone. Comment puis-je vous aider aujourd'hui ?",
      askQuestion: "Posez une question...",
      sendMessage: "Envoyer le message",
      thinking: "Réflexion en cours...",
      aiError: "Impossible d'obtenir une réponse. Veuillez réessayer.",
      aiDisclaimer:
        "Cet assistant fournit uniquement des informations éducatives. Il ne pose pas de diagnostic et ne prescrit pas de médicaments. Consultez toujours un professionnel de santé qualifié.",
      emergencyNotice:
        "En cas d'urgence médicale, contactez immédiatement les services médicaux d'urgence.",
      clearConversation: "Effacer la conversation",

      // NOTIFICATIONS
      notificationsDescription:
        "Restez informé de vos commandes et de votre compte.",
      unreadNotifications: "Notifications non lues",
      markAsRead: "Marquer comme lue",
      markAllAsRead: "Tout marquer comme lu",
      deleteNotification: "Supprimer la notification",
      noNotifications: "Vous n'avez aucune notification.",
      allCaughtUp: "Vous êtes à jour !",
      notificationDeleted: "Notification supprimée.",
      notificationError: "Impossible de charger les notifications.",
      orderNotification: "Mise à jour de commande",
      paymentNotification: "Mise à jour de paiement",
      deliveryNotification: "Mise à jour de livraison",
      prescriptionNotification: "Mise à jour d'ordonnance",

      // PIED DE PAGE
      footerDescription:
        "Votre partenaire santé local. Nous rendons les médicaments et les produits de santé plus accessibles à Somone.",
      quickLinks: "Liens rapides",
      contactUs: "Contactez-nous",
      contactNotice:
        "Les coordonnées seront disponibles ici prochainement.",
      healthInformation: "Informations de santé",
      footerDisclaimer:
        "Les informations fournies par FastMedicSomone sont uniquement éducatives et ne remplacent pas les conseils d'un professionnel de santé. Consultez toujours un professionnel qualifié.",
      allRightsReserved: "Tous droits réservés.",
      madeWith: "Fait avec",
      inSomone: "à Somone, Sénégal",

      // GÉNÉRAL
      loading: "Chargement...",
      error: "Une erreur est survenue.",
      success: "Opération réussie !",
      cancel: "Annuler",
      save: "Enregistrer",
      back: "Retour",
      submit: "Envoyer",
      required: "Ce champ est obligatoire.",
      tryAgain: "Veuillez réessayer.",
      close: "Fermer",
      yes: "Oui",
      no: "Non",
      searchPlaceholder: "Rechercher...",
      noResults: "Aucun résultat trouvé.",
      selectOption: "Sélectionnez une option",
      confirm: "Confirmer",
      edit: "Modifier",
      delete: "Supprimer",
      details: "Détails",
      status: "Statut",
      date: "Date",
      name: "Nom",
      actions: "Actions",
    },
  },
};

// =====================================================
// INITIALIZE I18NEXT
// =====================================================

i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

// =====================================================
// SAVE LANGUAGE PREFERENCE
// =====================================================

i18n.on("languageChanged", (language) => {
  localStorage.setItem("fastmedic-language", language);
});

export default i18n;

const { body, param, query } = require('express-validator');

// Auth validation rules
const registerValidation = [
  body('nome')
    .trim()
    .notEmpty()
    .withMessage('Nome richiesto')
    .isLength({ min: 2, max: 50 })
    .withMessage('Nome deve essere tra 2 e 50 caratteri'),
  
  body('cognome')
    .trim()
    .notEmpty()
    .withMessage('Cognome richiesto')
    .isLength({ min: 2, max: 50 })
    .withMessage('Cognome deve essere tra 2 e 50 caratteri'),
  
  body('email')
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password deve essere di almeno 6 caratteri')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password deve contenere almeno una lettera minuscola, una maiuscola e un numero'),
  
  body('telefono')
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Numero di telefono non valido'),
  
  body('dataNascita')
    .isISO8601()
    .withMessage('Data di nascita non valida')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18) {
        throw new Error('Devi essere maggiorenne per registrarti');
      }
      return true;
    }),
  
  body('indirizzo.via')
    .notEmpty()
    .withMessage('Via richiesta'),
  
  body('indirizzo.citta')
    .notEmpty()
    .withMessage('Città richiesta'),
  
  body('indirizzo.cap')
    .matches(/^\d{5}$/)
    .withMessage('CAP deve essere di 5 cifre'),
  
  body('indirizzo.provincia')
    .isLength({ min: 2, max: 2 })
    .withMessage('Provincia deve essere di 2 caratteri')
    .isUppercase()
    .withMessage('Provincia deve essere in maiuscolo'),
  
  body('role')
    .optional()
    .isIn(['cliente', 'bar_owner'])
    .withMessage('Ruolo non valido'),
  
  body('partitaIva')
    .if(body('role').equals('bar_owner'))
    .matches(/^\d{11}$/)
    .withMessage('Partita IVA deve essere di 11 cifre')
];

const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password richiesta')
];

const updateProfileValidation = [
  body('nome')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Nome deve essere tra 2 e 50 caratteri'),
  
  body('cognome')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Cognome deve essere tra 2 e 50 caratteri'),
  
  body('telefono')
    .optional()
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Numero di telefono non valido'),
  
  body('indirizzo.via')
    .optional()
    .notEmpty()
    .withMessage('Via richiesta'),
  
  body('indirizzo.citta')
    .optional()
    .notEmpty()
    .withMessage('Città richiesta'),
  
  body('indirizzo.cap')
    .optional()
    .matches(/^\d{5}$/)
    .withMessage('CAP deve essere di 5 cifre'),
  
  body('indirizzo.provincia')
    .optional()
    .isLength({ min: 2, max: 2 })
    .withMessage('Provincia deve essere di 2 caratteri')
    .isUppercase()
    .withMessage('Provincia deve essere in maiuscolo')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Password attuale richiesta'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Nuova password deve essere di almeno 6 caratteri')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Nuova password deve contenere almeno una lettera minuscola, una maiuscola e un numero')
];

// Bar validation rules
const createBarValidation = [
  body('nome')
    .trim()
    .notEmpty()
    .withMessage('Nome bar richiesto')
    .isLength({ max: 100 })
    .withMessage('Nome bar non può superare 100 caratteri'),
  
  body('descrizione')
    .trim()
    .notEmpty()
    .withMessage('Descrizione richiesta')
    .isLength({ max: 500 })
    .withMessage('Descrizione non può superare 500 caratteri'),
  
  body('indirizzo.via')
    .notEmpty()
    .withMessage('Via richiesta'),
  
  body('indirizzo.citta')
    .notEmpty()
    .withMessage('Città richiesta'),
  
  body('indirizzo.cap')
    .matches(/^\d{5}$/)
    .withMessage('CAP deve essere di 5 cifre'),
  
  body('indirizzo.provincia')
    .isLength({ min: 2, max: 2 })
    .withMessage('Provincia deve essere di 2 caratteri')
    .isUppercase()
    .withMessage('Provincia deve essere in maiuscolo'),
  
  body('indirizzo.coordinate.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitudine non valida'),
  
  body('indirizzo.coordinate.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitudine non valida'),
  
  body('contatti.telefono')
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Numero di telefono non valido'),
  
  body('contatti.email')
    .isEmail()
    .withMessage('Email non valida')
    .normalizeEmail()
];

// Cocktail validation rules
const createCocktailValidation = [
  body('nome')
    .trim()
    .notEmpty()
    .withMessage('Nome cocktail richiesto')
    .isLength({ max: 100 })
    .withMessage('Nome cocktail non può superare 100 caratteri'),
  
  body('descrizione')
    .trim()
    .notEmpty()
    .withMessage('Descrizione richiesta')
    .isLength({ max: 500 })
    .withMessage('Descrizione non può superare 500 caratteri'),
  
  body('categoria')
    .isIn(['classico', 'signature', 'tropicale', 'sour', 'martini', 'highball', 'lowball', 'shot', 'mocktail', 'seasonal'])
    .withMessage('Categoria non valida'),
  
  body('prezzo')
    .isFloat({ min: 0 })
    .withMessage('Prezzo deve essere positivo'),
  
  body('ingredienti')
    .isArray({ min: 1 })
    .withMessage('Almeno un ingrediente richiesto'),
  
  body('ingredienti.*.nome')
    .notEmpty()
    .withMessage('Nome ingrediente richiesto'),
  
  body('ingredienti.*.quantita')
    .notEmpty()
    .withMessage('Quantità ingrediente richiesta'),
  
  body('preparazione')
    .trim()
    .notEmpty()
    .withMessage('Preparazione richiesta')
    .isLength({ max: 1000 })
    .withMessage('Preparazione non può superare 1000 caratteri')
];

// Order validation rules
const createOrderValidation = [
  body('bar')
    .isMongoId()
    .withMessage('ID bar non valido'),
  
  body('items')
    .isArray({ min: 1 })
    .withMessage('Almeno un item richiesto'),
  
  body('items.*.cocktail')
    .isMongoId()
    .withMessage('ID cocktail non valido'),
  
  body('items.*.quantita')
    .isInt({ min: 1 })
    .withMessage('Quantità deve essere almeno 1'),
  
  body('indirizzoConsegna.via')
    .notEmpty()
    .withMessage('Via consegna richiesta'),
  
  body('indirizzoConsegna.citta')
    .notEmpty()
    .withMessage('Città consegna richiesta'),
  
  body('indirizzoConsegna.cap')
    .matches(/^\d{5}$/)
    .withMessage('CAP consegna deve essere di 5 cifre'),
  
  body('indirizzoConsegna.provincia')
    .isLength({ min: 2, max: 2 })
    .withMessage('Provincia consegna deve essere di 2 caratteri')
    .isUppercase()
    .withMessage('Provincia consegna deve essere in maiuscolo'),
  
  body('tipoConsegna')
    .isIn(['consegna', 'ritiro'])
    .withMessage('Tipo consegna non valido'),
  
  body('orarioConsegna')
    .isISO8601()
    .withMessage('Orario consegna non valido')
    .custom((value) => {
      const deliveryTime = new Date(value);
      const now = new Date();
      if (deliveryTime <= now) {
        throw new Error('Orario consegna deve essere nel futuro');
      }
      return true;
    }),
  
  body('pagamento.metodo')
    .isIn(['card', 'cash', 'paypal', 'apple_pay', 'google_pay'])
    .withMessage('Metodo pagamento non valido')
];

// Review validation rules
const createReviewValidation = [
  body('bar')
    .isMongoId()
    .withMessage('ID bar non valido'),
  
  body('ordine')
    .isMongoId()
    .withMessage('ID ordine non valido'),
  
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating deve essere tra 1 e 5'),
  
  body('commento')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Commento non può superare 500 caratteri'),
  
  body('aspetti.qualita')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating qualità deve essere tra 1 e 5'),
  
  body('aspetti.servizio')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating servizio deve essere tra 1 e 5'),
  
  body('aspetti.velocita')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating velocità deve essere tra 1 e 5'),
  
  body('aspetti.rapportoQualitaPrezzo')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating rapporto qualità-prezzo deve essere tra 1 e 5')
];

// ID validation
const mongoIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID non valido')
];

// Query validation
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Pagina deve essere un numero positivo'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve essere tra 1 e 100')
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation,
  createBarValidation,
  createCocktailValidation,
  createOrderValidation,
  createReviewValidation,
  mongoIdValidation,
  paginationValidation
};


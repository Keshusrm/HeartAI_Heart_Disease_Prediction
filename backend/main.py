import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os

app = FastAPI(title="HeartAI Backend", description="ML Models API for Heart Disease Prediction")

# Enable CORS for frontend connectivity
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Starting to load and preprocess dataset...")
dataset_path = os.path.join(os.path.dirname(__file__), '..', 'heart.csv')
if not os.path.exists(dataset_path):
    print(f"Error: Could not find heart.csv at {dataset_path}")

df = pd.read_csv(dataset_path)

# Rename columns to match frontend expectations
df_renamed = df.rename(columns={
    'Age': 'age',
    'RestingBP': 'trestbps',
    'Cholesterol': 'chol',
    'FastingBS': 'fbs',
    'MaxHR': 'thalach',
    'Oldpeak': 'oldpeak',
    'HeartDisease': 'target'
})

# Feature parameter mapping
if 'Sex' in df: df_renamed['sex'] = df['Sex'].map({'M': 1, 'F': 0}).fillna(0)
if 'ChestPainType' in df: df_renamed['cp'] = df['ChestPainType'].map({'TA': 0, 'ATA': 1, 'NAP': 2, 'ASY': 3}).fillna(0)
if 'RestingECG' in df: df_renamed['restecg'] = df['RestingECG'].map({'Normal': 0, 'ST': 1, 'LVH': 2}).fillna(0)
if 'ExerciseAngina' in df: df_renamed['exang'] = df['ExerciseAngina'].map({'N': 0, 'Y': 1}).fillna(0)
if 'ST_Slope' in df: df_renamed['slope'] = df['ST_Slope'].map({'Up': 0, 'Flat': 1, 'Down': 2}).fillna(0)

# Add missing columns used by the frontend (Cleveland specific placeholders)
df_renamed['ca'] = 0
df_renamed['thal'] = 0

# Enforce column order for the model matching
columns_order = ['age', 'sex', 'cp', 'trestbps', 'chol', 'fbs', 'restecg', 'thalach', 'exang', 'oldpeak', 'slope', 'ca', 'thal', 'target']
df_final = df_renamed[columns_order]

print("Preprocessing complete. Training models...")

# Prepare data for Scikit-Learn
X = df_final.drop('target', axis=1)
y = df_final['target']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Define all 5 required models
models = {
    'Logistic Regression': LogisticRegression(),
    'Decision Tree': DecisionTreeClassifier(random_state=42),
    'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
    'SVM': SVC(probability=True, random_state=42),
    'KNN': KNeighborsClassifier(n_neighbors=5)
}

best_model_name = ""
best_model = None
best_accuracy = 0
metrics_data = {}
conf_matrix_data = []

# Train & validate all models, keeping the best one
for name, model in models.items():
    model.fit(X_train_scaled, y_train)
    y_pred = model.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model trained: {name} | Accuracy: {acc*100:.2f}%")
    
    if acc > best_accuracy:
        best_accuracy = acc
        best_model = model
        best_model_name = name
        metrics_data = {
            'accuracy': acc,
            'precision': precision_score(y_test, y_pred, zero_division=0),
            'recall': recall_score(y_test, y_pred, zero_division=0),
            'f1_score': f1_score(y_test, y_pred, zero_division=0)
        }
        conf_matrix_data = confusion_matrix(y_test, y_pred).tolist()

print(f"\n=> Best Model Selected: {best_model_name} with Accuracy {best_accuracy*100:.2f}%")

# We prepare the dataset format for response
dataset_records = df_final.to_dict(orient='records')

class PredictRequest(BaseModel):
    age: float
    sex: float
    cp: float
    trestbps: float
    chol: float
    fbs: float
    restecg: float
    thalach: float
    exang: float
    oldpeak: float
    slope: float
    ca: float
    thal: float

@app.get("/dataset")
def get_dataset():
    """Return up to 500 records of standard dataset mapping for frontend UI"""
    return {"data": dataset_records[:500]}

@app.get("/metrics")
def get_metrics():
    """Return model performance metrics of the best model"""
    return metrics_data

@app.get("/confusion-matrix")
def get_confusion_matrix():
    """Return testing confusion matrix"""
    return {"matrix": conf_matrix_data}

@app.post("/predict")
def predict(req: PredictRequest):
    """Predict input patient params over the best trained model"""
    input_data = pd.DataFrame([{
        'age': req.age,
        'sex': req.sex,
        'cp': req.cp,
        'trestbps': req.trestbps,
        'chol': req.chol,
        'fbs': req.fbs,
        'restecg': req.restecg,
        'thalach': req.thalach,
        'exang': req.exang,
        'oldpeak': req.oldpeak,
        'slope': req.slope,
        'ca': req.ca,
        'thal': req.thal
    }])
    input_scaled = scaler.transform(input_data)
    pred = best_model.predict(input_scaled)[0]
    return {"prediction": int(pred)}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)

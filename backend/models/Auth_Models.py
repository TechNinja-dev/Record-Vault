from pydantic import BaseModel

class RegisterUser(BaseModel):
    user_name: str
    user_email: str
    password: str

class LoginUser(BaseModel):
    user_email:str
    password:str

class GoogleAuth(BaseModel):
    token: str

class CreatePassword(BaseModel):
    uid: str
    password: str

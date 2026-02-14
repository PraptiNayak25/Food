import requests
import sys
from datetime import datetime
import json
import tempfile
from io import BytesIO
from PIL import Image
import os

class FoodLifeAPITester:
    def __init__(self, base_url="https://harvest-scan.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.reset_token = None

    def log_result(self, test_name, success, details=""):
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ PASS: {test_name}")
            if details:
                print(f"   {details}")
        else:
            print(f"❌ FAIL: {test_name}")
            if details:
                print(f"   {details}")

    def test_api_endpoint(self, name, method, endpoint, expected_status, data=None, files=None, headers=None):
        """Test a single API endpoint"""
        url = f"{self.base_url}/api/{endpoint}"
        
        # Add auth header if token exists
        request_headers = headers or {}
        if self.token and 'Authorization' not in request_headers:
            request_headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=request_headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=request_headers, timeout=30)
                else:
                    if data:
                        request_headers['Content-Type'] = 'application/json'
                    response = requests.post(url, json=data, headers=request_headers, timeout=30)
            elif method == 'PUT':
                request_headers['Content-Type'] = 'application/json'
                response = requests.put(url, json=data, headers=request_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=request_headers, timeout=30)

            success = response.status_code == expected_status
            
            details = f"Status: {response.status_code}"
            if response.headers.get('content-type', '').startswith('application/json'):
                try:
                    details += f" | Response: {response.json()}"
                except:
                    details += f" | Response: {response.text[:100]}"
            else:
                details += f" | Response: {response.text[:100]}"

            self.log_result(name, success, details)
            
            return success, response

        except Exception as e:
            self.log_result(name, False, f"Exception: {str(e)}")
            return False, None

    def test_auth_signup(self):
        """Test user signup"""
        print("\n🔐 Testing Authentication - Signup")
        timestamp = datetime.now().strftime('%H%M%S')
        test_user_data = {
            'name': f'Test User {timestamp}',
            'email': f'testuser_{timestamp}@example.com',
            'password': 'TestPassword123!'
        }
        
        success, response = self.test_api_endpoint(
            "User Signup", "POST", "auth/signup", 201, test_user_data
        )
        
        if success and response:
            data = response.json()
            self.token = data.get('token')
            self.user_data = {
                'email': test_user_data['email'],
                'password': test_user_data['password'],
                'name': test_user_data['name']
            }
            print(f"   Token received: {self.token[:20]}..." if self.token else "   No token received")
        
        return success

    def test_auth_login(self):
        """Test user login"""
        print("\n🔐 Testing Authentication - Login")
        if not self.user_data:
            self.log_result("User Login", False, "No user data available - signup may have failed")
            return False
            
        login_data = {
            'email': self.user_data['email'],
            'password': self.user_data['password']
        }
        
        success, response = self.test_api_endpoint(
            "User Login", "POST", "auth/login", 200, login_data
        )
        
        if success and response:
            data = response.json()
            token_from_login = data.get('token')
            if token_from_login:
                self.token = token_from_login
                print(f"   New token from login: {self.token[:20]}...")
        
        return success

    def test_auth_me(self):
        """Test get current user info"""
        print("\n🔐 Testing Authentication - Get User Info")
        if not self.token:
            self.log_result("Get User Info", False, "No authentication token available")
            return False
            
        success, response = self.test_api_endpoint(
            "Get User Info", "GET", "auth/me", 200
        )
        
        return success

    def test_forgot_password(self):
        """Test forgot password functionality"""
        print("\n🔐 Testing Authentication - Forgot Password")
        if not self.user_data:
            self.log_result("Forgot Password", False, "No user data available")
            return False
            
        forgot_data = {'email': self.user_data['email']}
        
        success, response = self.test_api_endpoint(
            "Forgot Password", "POST", "auth/forgot-password", 200, forgot_data
        )
        
        if success and response:
            data = response.json()
            self.reset_token = data.get('reset_token')
            print(f"   Reset token received: {self.reset_token[:20]}..." if self.reset_token else "   No reset token received")
        
        return success

    def test_reset_password(self):
        """Test reset password functionality"""
        print("\n🔐 Testing Authentication - Reset Password")
        if not self.reset_token:
            self.log_result("Reset Password", False, "No reset token available")
            return False
            
        reset_data = {
            'token': self.reset_token,
            'new_password': 'NewPassword123!'
        }
        
        success, response = self.test_api_endpoint(
            "Reset Password", "POST", "auth/reset-password", 200, reset_data
        )
        
        if success:
            # Update user password for future tests
            self.user_data['password'] = 'NewPassword123!'
        
        return success

    def create_test_image(self):
        """Create a simple test image file"""
        try:
            # Create a simple RGB image
            img = Image.new('RGB', (100, 100), color='red')
            img_bytes = BytesIO()
            img.save(img_bytes, format='JPEG')
            img_bytes.seek(0)
            return img_bytes
        except Exception as e:
            print(f"Failed to create test image: {e}")
            return None

    def test_prediction_upload(self):
        """Test tomato quality prediction with image upload"""
        print("\n🍅 Testing Prediction - Image Upload & Analysis")
        if not self.token:
            self.log_result("Image Upload & Prediction", False, "No authentication token available")
            return False

        # Create a test image
        test_image = self.create_test_image()
        if not test_image:
            self.log_result("Image Upload & Prediction", False, "Could not create test image")
            return False

        try:
            files = {'image': ('test_tomato.jpg', test_image, 'image/jpeg')}
            headers = {'Authorization': f'Bearer {self.token}'}
            
            url = f"{self.base_url}/api/predict"
            response = requests.post(url, files=files, headers=headers, timeout=30)
            
            success = response.status_code == 200
            
            if success:
                data = response.json()
                prediction = data.get('prediction')
                confidence = data.get('confidence')
                
                details = f"Status: {response.status_code} | Prediction: {prediction} | Confidence: {confidence}"
                # Verify prediction is one of expected values
                if prediction in ['Ripe', 'Unripe', 'Damaged'] and isinstance(confidence, (int, float)):
                    details += " | Valid prediction format"
                else:
                    success = False
                    details += " | Invalid prediction format"
            else:
                details = f"Status: {response.status_code} | Response: {response.text[:200]}"
                
            self.log_result("Image Upload & Prediction", success, details)
            return success
            
        except Exception as e:
            self.log_result("Image Upload & Prediction", False, f"Exception: {str(e)}")
            return False

    def test_get_predictions(self):
        """Test getting user's predictions history"""
        print("\n🍅 Testing Prediction - Get Predictions History")
        if not self.token:
            self.log_result("Get Predictions", False, "No authentication token available")
            return False
            
        success, response = self.test_api_endpoint(
            "Get Predictions", "GET", "predictions", 200
        )
        
        if success and response:
            data = response.json()
            predictions_list = data.get('predictions', [])
            details = f"Found {len(predictions_list)} predictions"
            self.log_result("Get Predictions", success, details)
        
        return success

    def test_unauthorized_access(self):
        """Test unauthorized access to protected endpoints"""
        print("\n🔒 Testing Unauthorized Access")
        
        # Save current token and remove it
        saved_token = self.token
        self.token = None
        
        # Test protected endpoints without token
        endpoints = [
            ("auth/me", "GET", 401),
            ("predict", "POST", 401),
            ("predictions", "GET", 401)
        ]
        
        results = []
        for endpoint, method, expected_status in endpoints:
            success, response = self.test_api_endpoint(
                f"Unauthorized {method} {endpoint}", method, endpoint, expected_status
            )
            results.append(success)
        
        # Restore token
        self.token = saved_token
        
        return all(results)

    def test_invalid_requests(self):
        """Test various invalid request scenarios"""
        print("\n❌ Testing Invalid Requests")
        
        # Test signup with missing fields
        success1, _ = self.test_api_endpoint(
            "Signup Missing Fields", "POST", "auth/signup", 400,
            {'name': 'Test', 'email': ''}  # Missing password, empty email
        )
        
        # Test login with wrong credentials
        success2, _ = self.test_api_endpoint(
            "Login Wrong Credentials", "POST", "auth/login", 401,
            {'email': 'wrong@example.com', 'password': 'wrongpassword'}
        )
        
        # Test forgot password with non-existent email
        success3, _ = self.test_api_endpoint(
            "Forgot Password Non-existent Email", "POST", "auth/forgot-password", 404,
            {'email': 'nonexistent@example.com'}
        )
        
        return success1 and success2 and success3

    def run_all_tests(self):
        """Run complete test suite"""
        print("🍅 Food Life API Testing Suite")
        print("=" * 50)
        print(f"Testing against: {self.base_url}")
        print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print()

        try:
            # Authentication flow tests
            if not self.test_auth_signup():
                print("❌ Critical: Signup failed, skipping dependent tests")
                return False

            self.test_auth_login()
            self.test_auth_me()
            self.test_forgot_password()
            self.test_reset_password()
            
            # Re-login with new password after reset
            self.test_auth_login()
            
            # Prediction tests
            self.test_prediction_upload()
            self.test_get_predictions()
            
            # Security tests
            self.test_unauthorized_access()
            self.test_invalid_requests()

        except Exception as e:
            print(f"❌ Test suite failed with exception: {e}")
            return False

        finally:
            # Print summary
            print("\n" + "=" * 50)
            print("📊 Test Results Summary")
            print(f"Total tests: {self.tests_run}")
            print(f"Passed: {self.tests_passed}")
            print(f"Failed: {self.tests_run - self.tests_passed}")
            print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")
            
            if self.tests_passed == self.tests_run:
                print("🎉 All tests passed!")
                return True
            else:
                print("⚠️  Some tests failed. Check logs above.")
                return False

def main():
    """Main function to run the tests"""
    tester = FoodLifeAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())